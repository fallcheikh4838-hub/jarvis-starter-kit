#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script de génération automatique du CV de Cheikh Fall
Génère un fichier Word (.docx) formaté et professionnel
"""

try:
    from docx import Document
    from docx.shared import Pt, RGBColor, Inches
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.oxml.ns import qn
    from docx.oxml import OxmlElement
except ImportError:
    print("❌ La bibliothèque python-docx n'est pas installée.")
    print("📦 Installation en cours...")
    import subprocess
    import sys
    subprocess.check_call([sys.executable, "-m", "pip", "install", "python-docx"])
    print("✅ Installation terminée ! Relancez le script.")
    sys.exit(0)


def ajouter_ligne_horizontale(paragraph):
    """Ajoute une ligne horizontale sous un paragraphe"""
    p = paragraph._p
    pPr = p.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr')
    pPr.insert_element_before(pBdr,
        'w:shd', 'w:tabs', 'w:suppressAutoHyphens', 'w:kinsoku', 'w:wordWrap',
        'w:overflowPunct', 'w:topLinePunct', 'w:autoSpaceDE', 'w:autoSpaceDN',
        'w:bidi', 'w:adjustRightInd', 'w:snapToGrid', 'w:spacing', 'w:ind',
        'w:contextualSpacing', 'w:mirrorIndents', 'w:suppressOverlap', 'w:jc',
        'w:textDirection', 'w:textAlignment', 'w:textboxTightWrap',
        'w:outlineLvl', 'w:divId', 'w:cnfStyle', 'w:rPr', 'w:sectPr',
        'w:pPrChange'
    )
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single')
    bottom.set(qn('w:sz'), '12')
    bottom.set(qn('w:space'), '1')
    bottom.set(qn('w:color'), '2C3E50')
    pBdr.append(bottom)


def creer_cv():
    """Génère le CV de Cheikh Fall en format Word"""

    print("📄 Génération du CV en cours...")

    # Créer un nouveau document
    doc = Document()

    # Définir les marges (en inches)
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(0.5)
        section.bottom_margin = Inches(0.5)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)

    # ============================================
    # EN-TÊTE : NOM ET TITRE
    # ============================================
    nom = doc.add_paragraph()
    nom.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_nom = nom.add_run('Cheikh Fall')
    run_nom.font.size = Pt(26)
    run_nom.font.bold = True
    run_nom.font.color.rgb = RGBColor(44, 62, 80)  # Bleu foncé professionnel

    titre = doc.add_paragraph()
    titre.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_titre = titre.add_run('Étudiant en M2 Audit et Contrôle de gestion - Recherche de Stage/Emploi')
    run_titre.font.size = Pt(12)
    run_titre.font.color.rgb = RGBColor(52, 73, 94)

    # Coordonnées
    coordonnees = doc.add_paragraph()
    coordonnees.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_coord = coordonnees.add_run('Tel: +22248389172  |  Mail: fallcheikh4838@gmail.com')
    run_coord.font.size = Pt(10)

    # Ligne de séparation
    sep1 = doc.add_paragraph()
    ajouter_ligne_horizontale(sep1)

    # ============================================
    # PROFIL PROFESSIONNEL
    # ============================================
    section_profil = doc.add_paragraph()
    run_section = section_profil.add_run('PROFIL PROFESSIONNEL')
    run_section.font.size = Pt(14)
    run_section.font.bold = True
    run_section.font.color.rgb = RGBColor(44, 62, 80)

    profil_texte = doc.add_paragraph()
    profil_texte.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    run_profil = profil_texte.add_run(
        "Étudiant en Master 2 Audit et Contrôle de gestion avec une expérience solide en "
        "comptabilité, gestion des stocks, contrôle des flux et analyse financière. Rigoureux, "
        "organisé et doté d'un fort esprit analytique, je cherche à intégrer une structure où "
        "je pourrai contribuer à l'optimisation des processus, au contrôle interne et à la "
        "gestion des risques. Maîtrise des outils comptables (Sage 100, GTI) et des normes "
        "d'audit OHADA."
    )
    run_profil.font.size = Pt(11)

    # Ligne de séparation
    sep2 = doc.add_paragraph()
    ajouter_ligne_horizontale(sep2)

    # ============================================
    # EXPÉRIENCES PROFESSIONNELLES
    # ============================================
    section_exp = doc.add_paragraph()
    run_exp = section_exp.add_run('EXPÉRIENCES PROFESSIONNELLES')
    run_exp.font.size = Pt(14)
    run_exp.font.bold = True
    run_exp.font.color.rgb = RGBColor(44, 62, 80)

    doc.add_paragraph()  # Espace

    # Expérience 1 : MIF
    exp1_titre = doc.add_paragraph()
    run_exp1_titre = exp1_titre.add_run('GESTIONNAIRE DE STOCK')
    run_exp1_titre.font.size = Pt(12)
    run_exp1_titre.font.bold = True
    run_exp1_date = exp1_titre.add_run('                                                    2026')
    run_exp1_date.font.size = Pt(11)
    run_exp1_date.font.italic = True

    exp1_entreprise = doc.add_paragraph()
    run_exp1_entr = exp1_entreprise.add_run('MAURITANIENNE DES INDUSTRIES DE FIBRES (MIF)')
    run_exp1_entr.font.size = Pt(11)
    run_exp1_entr.font.bold = True
    run_exp1_periode = exp1_entreprise.add_run('                    Janvier - Juin')
    run_exp1_periode.font.size = Pt(10)
    run_exp1_periode.font.italic = True

    missions_mif = [
        "Piloter la gestion des stocks et superviser les mouvements d'entrée et de sortie pour garantir la traçabilité complète des matières premières et produits finis.",
        "Optimiser les approvisionnements en analysant les niveaux de stock, les seuils de réapprovisionnement et les délais de livraison pour réduire les ruptures.",
        "Assurer le contrôle physique régulier des inventaires et réaliser les rapprochements avec les données comptables pour détecter et corriger les écarts.",
        "Élaborer des tableaux de bord de suivi des stocks et produire des rapports d'analyse pour la direction, facilitant la prise de décision stratégique.",
        "Coordonner avec les services achats, production et comptabilité pour assurer la cohérence des données et l'optimisation des flux logistiques."
    ]

    for mission in missions_mif:
        p = doc.add_paragraph(mission, style='List Bullet')
        p.paragraph_format.left_indent = Inches(0.25)
        for run in p.runs:
            run.font.size = Pt(10)

    doc.add_paragraph()  # Espace entre expériences

    # Expérience 2 : Delta Bois
    exp2_titre = doc.add_paragraph()
    run_exp2_titre = exp2_titre.add_run('COMPTABLE')
    run_exp2_titre.font.size = Pt(12)
    run_exp2_titre.font.bold = True
    run_exp2_date = exp2_titre.add_run('                                                             2023-2024')
    run_exp2_date.font.size = Pt(11)
    run_exp2_date.font.italic = True

    exp2_entreprise = doc.add_paragraph()
    run_exp2_entr = exp2_entreprise.add_run('DELTA BOIS')
    run_exp2_entr.font.size = Pt(11)
    run_exp2_entr.font.bold = True

    missions_delta = [
        "Intégrer et vérifier les opérations comptables dans le logiciel pour assurer la conformité et la précision des données financières.",
        "Contrôler et optimiser la gestion des stocks pour réduire les coûts, améliorer la rotation et assurer la disponibilité des produits.",
        "Superviser la gestion de la caisse, optimiser les flux de trésorerie et garantir la disponibilité des fonds.",
        "Réaliser des rapprochements bancaires et produire des états de trésorerie pour le contrôle interne."
    ]

    for mission in missions_delta:
        p = doc.add_paragraph(mission, style='List Bullet')
        p.paragraph_format.left_indent = Inches(0.25)
        for run in p.runs:
            run.font.size = Pt(10)

    doc.add_paragraph()  # Espace entre expériences

    # Expérience 3 : Cabinet BUMEX
    exp3_titre = doc.add_paragraph()
    run_exp3_titre = exp3_titre.add_run('ASSISTANT COMPTABLE STAGE')
    run_exp3_titre.font.size = Pt(12)
    run_exp3_titre.font.bold = True
    run_exp3_date = exp3_titre.add_run('                                             2022-2023')
    run_exp3_date.font.size = Pt(11)
    run_exp3_date.font.italic = True

    exp3_entreprise = doc.add_paragraph()
    run_exp3_entr = exp3_entreprise.add_run('CABINET BUMEX (BUREAU DE MAURITANIE D\'EXPERTISE)')
    run_exp3_entr.font.size = Pt(11)
    run_exp3_entr.font.bold = True

    missions_bumex = [
        "Réaliser des rapprochements bancaires précis pour identifier et rectifier rapidement les écarts, renforçant la fiabilité des comptes.",
        "Élaborer et vérifier les fiches de paie en assurant conformité avec la législation sociale et la précision des rémunérations.",
        "Optimiser la saisie des opérations comptables pour garantir la conformité et la précision des données.",
        "Participer aux missions d'audit : contrôle des pièces justificatives, tests de cohérence, analyse des comptes."
    ]

    for mission in missions_bumex:
        p = doc.add_paragraph(mission, style='List Bullet')
        p.paragraph_format.left_indent = Inches(0.25)
        for run in p.runs:
            run.font.size = Pt(10)

    # Ligne de séparation
    sep3 = doc.add_paragraph()
    ajouter_ligne_horizontale(sep3)

    # ============================================
    # FORMATIONS
    # ============================================
    section_form = doc.add_paragraph()
    run_form = section_form.add_run('FORMATIONS')
    run_form.font.size = Pt(14)
    run_form.font.bold = True
    run_form.font.color.rgb = RGBColor(44, 62, 80)

    doc.add_paragraph()  # Espace

    # Master 2
    form1 = doc.add_paragraph()
    run_form1 = form1.add_run('MASTER 2 AUDIT ET CONTRÔLE DE GESTION (en cours)')
    run_form1.font.size = Pt(12)
    run_form1.font.bold = True
    run_form1_date = form1.add_run('                    2024-2025')
    run_form1_date.font.size = Pt(11)
    run_form1_date.font.italic = True

    form1_detail = doc.add_paragraph('UNIVERSITÉ GASTON BERGER (Saint-Louis, Sénégal)')
    for run in form1_detail.runs:
        run.font.size = Pt(11)

    form1_memoire = doc.add_paragraph()
    form1_memoire.paragraph_format.left_indent = Inches(0.25)
    run_memoire = form1_memoire.add_run('• Mémoire : Audit et contrôle de gestion appliqués au secteur industriel\n  Cas d\'étude : Mauritanienne des Industries de Fibres (MIF)')
    run_memoire.font.size = Pt(10)

    doc.add_paragraph()  # Espace

    # Licence
    form2 = doc.add_paragraph()
    run_form2 = form2.add_run('LICENCE ÉCONOMIE ET GESTION (FINANCE ET COMPTABILITÉ)')
    run_form2.font.size = Pt(12)
    run_form2.font.bold = True
    run_form2_date = form2.add_run('               2019-2022')
    run_form2_date.font.size = Pt(11)
    run_form2_date.font.italic = True

    form2_detail = doc.add_paragraph('FACULTÉ DES SCIENCES JURIDIQUES ET ÉCONOMIQUES DE NOUAKCHOTT')
    for run in form2_detail.runs:
        run.font.size = Pt(11)

    doc.add_paragraph()  # Espace

    # Baccalauréat
    form3 = doc.add_paragraph()
    run_form3 = form3.add_run('BACCALAURÉAT D')
    run_form3.font.size = Pt(12)
    run_form3.font.bold = True
    run_form3_date = form3.add_run('                                                      2018-2019')
    run_form3_date.font.size = Pt(11)
    run_form3_date.font.italic = True

    form3_detail = doc.add_paragraph('LYCÉE NOURA EL ILME DE NOUAKCHOTT')
    for run in form3_detail.runs:
        run.font.size = Pt(11)

    # Ligne de séparation
    sep4 = doc.add_paragraph()
    ajouter_ligne_horizontale(sep4)

    # ============================================
    # COMPÉTENCES (en 2 colonnes)
    # ============================================
    section_comp = doc.add_paragraph()
    run_comp = section_comp.add_run('SOFT SKILLS                          LOGICIELS')
    run_comp.font.size = Pt(14)
    run_comp.font.bold = True
    run_comp.font.color.rgb = RGBColor(44, 62, 80)

    comp1 = doc.add_paragraph()
    run_comp1 = comp1.add_run('➤ Rigueur                            ➤ Microsoft Office (Word, Excel)')
    run_comp1.font.size = Pt(11)

    comp2 = doc.add_paragraph()
    run_comp2 = comp2.add_run('➤ Organisation                       ➤ Sage 100 comptabilité')
    run_comp2.font.size = Pt(11)

    comp3 = doc.add_paragraph()
    run_comp3 = comp3.add_run('➤ Motivation                         ➤ GTI comptabilité')
    run_comp3.font.size = Pt(11)

    comp4 = doc.add_paragraph()
    run_comp4 = comp4.add_run('➤ Communication')
    run_comp4.font.size = Pt(11)

    # Ligne de séparation
    sep5 = doc.add_paragraph()
    ajouter_ligne_horizontale(sep5)

    # ============================================
    # LANGUES ET INTÉRÊTS
    # ============================================
    section_langues = doc.add_paragraph()
    run_langues = section_langues.add_run('LANGUES                              INTÉRÊTS')
    run_langues.font.size = Pt(14)
    run_langues.font.bold = True
    run_langues.font.color.rgb = RGBColor(44, 62, 80)

    lang1 = doc.add_paragraph()
    run_lang1 = lang1.add_run('➤ Arabe : Bon                        ➤ Sport')
    run_lang1.font.size = Pt(11)

    lang2 = doc.add_paragraph()
    run_lang2 = lang2.add_run('➤ Anglais : Débutant                 ➤ Lecture')
    run_lang2.font.size = Pt(11)

    lang3 = doc.add_paragraph()
    run_lang3 = lang3.add_run('➤ Français : Très bon                ➤ Voyage')
    run_lang3.font.size = Pt(11)

    lang4 = doc.add_paragraph()
    run_lang4 = lang4.add_run('                                     ➤ Musique')
    run_lang4.font.size = Pt(11)

    # Sauvegarder le document
    nom_fichier = 'CV_Cheikh_Fall_2026.docx'
    doc.save(nom_fichier)

    print(f"✅ CV généré avec succès : {nom_fichier}")
    print(f"📍 Emplacement : {nom_fichier}")
    print("\n🎉 Votre CV est prêt ! Vous pouvez maintenant l'ouvrir avec Microsoft Word.")


if __name__ == "__main__":
    creer_cv()
