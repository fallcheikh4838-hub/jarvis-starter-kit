import { prisma } from '../../config/database';
import { hashPassword, comparePassword } from '../../utils/hash';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { logger } from '../../utils/logger';
import { RegisterData, LoginCredentials, AuthTokens, User, JWTPayload } from '@tijarti/shared';
import { UserRole, SubscriptionPlan } from '@tijarti/shared';

export class AuthService {
  async register(data: RegisterData): Promise<{ user: User; tokens: AuthTokens; tenant_id: string }> {
    try {
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
      });

      if (existingUser) {
        throw new Error('DUPLICATE_EMAIL');
      }

      const hashedPassword = await hashPassword(data.password);

      const result = await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email: data.email,
            passwordHash: hashedPassword,
            fullName: data.full_name,
            phone: data.phone,
            locale: data.locale || 'fr',
            role: UserRole.OWNER,
          },
        });

        const tenantSlug = data.email.split('@')[0] + '-' + Date.now();
        const tenant = await tx.tenant.create({
          data: {
            name: `Commerce de ${data.full_name}`,
            slug: tenantSlug,
            ownerId: user.id,
            settings: {
              currency: 'MRU',
              locale: data.locale || 'fr',
              timezone: 'Africa/Nouakchott',
            },
            subscriptionPlan: SubscriptionPlan.FREE,
          },
        });

        await tx.tenantMember.create({
          data: {
            tenantId: tenant.id,
            userId: user.id,
            role: UserRole.OWNER,
            permissions: ['*'],
          },
        });

        return { user, tenant };
      });

      logger.info('Nouvel utilisateur enregistré', { userId: result.user.id, tenantId: result.tenant.id });

      const tokens = this.generateTokensForUser(result.user, result.tenant.id);

      return {
        user: this.sanitizeUser(result.user),
        tokens,
        tenant_id: result.tenant.id,
      };
    } catch (error: any) {
      logger.error('Erreur lors de l\'enregistrement', { error: error.message });
      throw error;
    }
  }

  async login(credentials: LoginCredentials): Promise<{ user: User; tokens: AuthTokens; tenant_id: string }> {
    try {
      const user = await prisma.user.findUnique({
        where: { email: credentials.email },
        include: {
          tenantMemberships: {
            take: 1,
            orderBy: { created_at: 'asc' },
          },
        },
      });

      if (!user) {
        throw new Error('INVALID_CREDENTIALS');
      }

      const isPasswordValid = await comparePassword(credentials.password, user.passwordHash);

      if (!isPasswordValid) {
        throw new Error('INVALID_CREDENTIALS');
      }

      if (!user.tenantMemberships || user.tenantMemberships.length === 0) {
        throw new Error('NO_TENANT_ACCESS');
      }

      const tenantId = user.tenantMemberships[0].tenantId;

      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      logger.info('Connexion réussie', { userId: user.id, tenantId });

      const tokens = this.generateTokensForUser(user, tenantId);

      return {
        user: this.sanitizeUser(user),
        tokens,
        tenant_id: tenantId,
      };
    } catch (error: any) {
      logger.error('Erreur lors de la connexion', { error: error.message });
      throw error;
    }
  }

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    try {
      const payload = verifyRefreshToken(refreshToken);

      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
        include: {
          tenantMemberships: {
            take: 1,
            orderBy: { created_at: 'asc' },
          },
        },
      });

      if (!user || !user.tenantMemberships || user.tenantMemberships.length === 0) {
        throw new Error('INVALID_TOKEN');
      }

      const tenantId = user.tenantMemberships[0].tenantId;

      logger.info('Token rafraîchi', { userId: user.id });

      return this.generateTokensForUser(user, tenantId);
    } catch (error: any) {
      logger.error('Erreur lors du rafraîchissement du token', { error: error.message });
      throw error;
    }
  }

  private generateTokensForUser(user: any, tenantId: string): AuthTokens {
    const jwtPayload: Omit<JWTPayload, 'exp'> = {
      sub: user.id,
      email: user.email,
      tenant_id: tenantId,
      role: user.role,
    };

    const accessToken = generateAccessToken(jwtPayload);
    const refreshToken = generateRefreshToken(user.id);

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 900,
    };
  }

  private sanitizeUser(user: any): User {
    const { passwordHash, ...sanitized } = user;
    return sanitized as User;
  }
}

export const authService = new AuthService();
