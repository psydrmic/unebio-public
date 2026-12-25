import argparse
import csv
import json
import subprocess
import math
import os
import matplotlib.pyplot as plt
import matplotlib.patheffects as path_effects
from datetime import datetime, date, timedelta
from PIL import Image, ImageDraw, ImageFont
plt.rcParams["font.family"] = "DejaVu Sans"

# ============================================================
# ARGUMENTS EN LIGNE DE COMMANDE
# ============================================================
# Invoqué par la commande Artisan `climat:generer`
# (app/Console/Commands/GenererImagesClimat.php), qui fournit des
# chemins absolus : les images finales vont dans le disque public
# Laravel (storage/app/public/climat, servi via /storage/climat/...),
# les fonds/logo viennent de scripts/climat/assets, et le CSV
# téléchargé est écrit dans un dossier de travail temporaire.

parser = argparse.ArgumentParser(
    description="Génère les images climatiques Unebio.com à partir des données ERA5/Copernicus."
)
parser.add_argument(
    "--output-dir",
    required=True,
    help="Dossier où écrire les images PNG finales."
)
parser.add_argument(
    "--assets-dir",
    required=True,
    help="Dossier contenant les fonds (backgroundN.jpg) et le logo (huge.png)."
)
parser.add_argument(
    "--work-dir",
    required=True,
    help="Dossier de travail pour le CSV téléchargé."
)
args = parser.parse_args()

dossier_images = args.output_dir
dossier_assets = args.assets_dir
dossier_travail = args.work_dir

os.makedirs(dossier_images, exist_ok=True)
os.makedirs(dossier_travail, exist_ok=True)


def asset(nom_fichier):
    """Chemin absolu vers un fond ou un logo du dossier assets."""
    return os.path.join(dossier_assets, nom_fichier)


chemin = os.path.join(
    dossier_images,
    "moyennes_climatiques.jpg"
)

# ============================================================
# TÉLÉCHARGEMENT DU FICHIER ERA5
# ============================================================

URL_ERA5 = (
    "https://sites.ecmwf.int/data/climatepulse/data/"
    "series/era5_daily_series_2t_global.csv"
)

fichier_entree = os.path.join(dossier_travail, "era5_daily_series_2t_global.csv")
fichier_sortie = os.path.join(dossier_travail, "copernicus_modifie.csv")

subprocess.run([
    "wget",
    "-O",
    fichier_entree,
    URL_ERA5
], check=True)

# ============================================================
# OFFSET QUOTIDIEN COPERNICUS
# Référence ERA5 : 1991-2020
# Conversion vers : 1850-1900
# ============================================================

def offset_quotidien(date_obj):
    """
    Retourne l'offset quotidien en °C pour convertir une
    anomalie ERA5 1991-2020 vers une anomalie 1850-1900.
    """

    # --------------------------------------------------------
    # 29 février
    # --------------------------------------------------------

    if date_obj.month == 2 and date_obj.day == 29:

        date_28 = date_obj.replace(day=28)
        date_1_mars = date_obj.replace(
            month=3,
            day=1
        )

        return (
            offset_quotidien(date_28)
            + offset_quotidien(date_1_mars)
        ) / 2.0

    # --------------------------------------------------------
    # Jour de l'année dans une année de 365 jours
    # --------------------------------------------------------

    jour = date_obj.timetuple().tm_yday

    if date_obj.month > 2:
        jour -= 1

    angle = (
        2.0
        * math.pi
        * (jour - 0.5)
        / 365.0
    )

    return (
        0.88
        + 0.05 * math.sin(angle)
        + 0.07 * math.cos(angle)
    )


# ============================================================
# LISTES DES DONNÉES
# ============================================================

temperatures = []
dates_traitees = []

# Liste contenant les couples :
# (date, anomalie convertie)
donnees = []

# Liste contenant, pour chaque journée, le détail complet du calcul
# (utilisée par exporter_donnees_json() pour le tableau de bord et la
# page de méthodologie ; les images continuent d'utiliser `donnees`).
enregistrements = []

# ============================================================
# TRAITEMENT DU FICHIER
# ============================================================

with open(
    fichier_entree,
    "r",
    encoding="utf-8",
    newline=""
) as entree, open(
    fichier_sortie,
    "w",
    encoding="utf-8",
    newline=""
) as sortie:

    lecteur = csv.reader(entree)
    ecrivain = csv.writer(sortie)

    # --------------------------------------------------------
    # Ignorer les 18 premières lignes de métadonnées
    # --------------------------------------------------------

    for _ in range(18):
        next(lecteur, None)

    # --------------------------------------------------------
    # Écrire notre propre en-tête
    # --------------------------------------------------------

    ecrivain.writerow([
        "date",
        "ano_91-20",
        "offset_quotidien_1850-1900",
        "ano_1850-1900",
        "status"
    ])

    # --------------------------------------------------------
    # Lire chaque ligne
    # --------------------------------------------------------

    for ligne in lecteur:

        try:

            # Vérification minimale
            if len(ligne) < 5:
                continue

            # ------------------------------------------------
            # Colonnes ERA5
            # ------------------------------------------------

            texte_date = ligne[0]
            anomalie_91_20 = float(ligne[3])
            status = ligne[4]

            # float("nan") / float("inf") ne lèvent pas ValueError : un
            # marqueur de donnée manquante dans le CSV source passerait
            # donc le filtre ci-dessus. On l'écarte comme une ligne
            # malformée (comme les autres exceptions plus bas), sinon il
            # se propage jusqu'au JSON du tableau de bord et le rend
            # invalide (NaN/Infinity ne sont pas de la JSON valide),
            # cassant silencieusement climat_data.json en entier.
            if not math.isfinite(anomalie_91_20):
                continue

            # ------------------------------------------------
            # Conversion de la date
            # ------------------------------------------------

            date_obj = datetime.strptime(
                texte_date,
                "%Y-%m-%d"
            ).date()

            # ------------------------------------------------
            # OFFSET QUOTIDIEN
            # ------------------------------------------------

            offset = offset_quotidien(date_obj)

            # ------------------------------------------------
            # Conversion vers 1850-1900
            # ------------------------------------------------

            anomalie_1850_1900 = (
                anomalie_91_20 + offset
            )

            # ------------------------------------------------
            # Ajouter aux listes
            # ------------------------------------------------

            temperatures.append(
                anomalie_1850_1900
            )

            dates_traitees.append(
                date_obj
            )

            donnees.append(
                (
                    date_obj,
                    anomalie_1850_1900
                )
            )

            enregistrements.append(
                {
                    "date": date_obj,
                    "ano_91_20": anomalie_91_20,
                    "offset": offset,
                    "ano_1850_1900": anomalie_1850_1900,
                    "status": status,
                }
            )

            # ------------------------------------------------
            # Écrire la nouvelle ligne
            # ------------------------------------------------

            nouvelle_ligne = [
                texte_date,
                f"{anomalie_91_20:.3f}",
                f"{offset:.4f}",
                f"{anomalie_1850_1900:.3f}",
                status
            ]

            ecrivain.writerow(
                nouvelle_ligne
            )

        except (
            ValueError,
            IndexError,
            KeyError
        ):
            # Ignorer les lignes impossibles à traiter
            continue


# ============================================================
# FONCTION POUR CALCULER LES MOYENNES MOBILES
# ============================================================

def afficher_moyenne(
    nombre_jours,
    nom_periode
):

    if len(temperatures) >= nombre_jours:

        valeurs = temperatures[
            -nombre_jours:
        ]

        moyenne = (
            sum(valeurs)
            / len(valeurs)
        )

        print(
            f"{nom_periode} était de "
            f"+{moyenne:.3f} °C "
            f"par rapport à la moyenne "
            f"préindustrielle de 1850-1900."
        )

    else:

        print(
            f"Le fichier contient moins de "
            f"{nombre_jours} journées."
        )


# ============================================================
# FONCTION POUR CALCULER LA MOYENNE D'UNE ANNÉE
# ============================================================

def moyenne_annee(annee):

    valeurs = [
        temperature
        for date_obj, temperature in donnees
        if date_obj.year == annee
    ]

    if valeurs:

        return (
            sum(valeurs)
            / len(valeurs)
        )

    return None


# ============================================================
# CALCULS DES PÉRIODES MOBILES
# ============================================================

print()
print("============================================================")
print("MOYENNES MOBILES")
print("============================================================")

afficher_moyenne(
    30,
    "La moyenne des 30 derniers jours"
)

afficher_moyenne(
    60,
    "La moyenne des 60 derniers jours"
)

afficher_moyenne(
    90,
    "La moyenne des 90 derniers jours"
)

afficher_moyenne(
    180,
    "La moyenne des 180 derniers jours"
)

afficher_moyenne(
    365,
    "La moyenne des 365 derniers jours"
)

afficher_moyenne(
    730,
    "La moyenne des 730 derniers jours"
)

afficher_moyenne(
    1095,
    "La moyenne des 1095 derniers jours"
)


# ============================================================
# MOYENNES DES ANNÉES CIVILES
# ============================================================

print()
print("============================================================")
print("MOYENNES PAR ANNÉE CIVILE")
print("============================================================")

for annee in [2026, 2025, 2024, 2023]:

    moyenne = moyenne_annee(annee)

    if moyenne is not None:

        nombre_donnees = sum(
            1
            for date_obj, temperature in donnees
            if date_obj.year == annee
        )

        if annee == 2026:

            print(
                f"2026 (jusqu'à la dernière donnée) : "
                f"+{moyenne:.3f} °C "
                f"({nombre_donnees} journées)"
            )

        else:

            print(
                f"{annee} : "
                f"+{moyenne:.3f} °C "
                f"({nombre_donnees} journées)"
            )

    else:

        print(
            f"Aucune donnée disponible pour {annee}."
        )


# ============================================================
# DERNIÈRE JOURNÉE
# ============================================================

print()
print("============================================================")
print("DERNIÈRE DONNÉE")
print("============================================================")

if donnees:

    # On prend réellement la date la plus récente.
    derniere_date, derniere_temperature = max(
        donnees,
        key=lambda x: x[0]
    )

    print(
        f"Dernière journée : "
        f"{derniere_date}"
    )

    print(
        f"Anomalie de la dernière journée : "
        f"+{derniere_temperature:.3f} °C "
        f"par rapport à la moyenne "
        f"préindustrielle de 1850-1900."
    )

else:

    print(
        "Aucune donnée disponible."
    )


# ============================================================
# INFORMATIONS SUR LA MÉTHODE
# ============================================================

print()
print("------------------------------------------------------------")
print("Conversion des anomalies ERA5")
print("------------------------------------------------------------")

print(
    "Référence ERA5 originale : 1991-2020"
)

print(
    "Référence convertie      : 1850-1900"
)

print()

print(
    "Méthode : offset quotidien de type Fourier"
)

print(
    "Offset annuel moyen     : +0.88 °C"
)

print(
    "Amplitude sinusoïdale   : 0.05 °C"
)

print(
    "Amplitude cosinusoïdale : 0.07 °C"
)

print()

print(
    "Formule pour une année normale :"
)

print(
    "offset = 0.88 + "
    "0.05*sin(2*pi*(n-0.5)/365) + "
    "0.07*cos(2*pi*(n-0.5)/365)"
)

print()

print(
    "29 février : moyenne des offsets "
    "du 28 février et du 1er mars."
)

print()

print(
    "Formule : anomalie 1850-1900 = "
    "anomalie 1991-2020 + offset quotidien"
)

print()

print(
    f"Fichier créé : {fichier_sortie}"
)

print(
    f"Nombre de données traitées : "
    f"{len(temperatures)}"
)

if dates_traitees:

    print(
        f"Première date traitée : "
        f"{min(dates_traitees)}"
    )

    print(
        f"Dernière date traitée : "
        f"{max(dates_traitees)}"
    )


# ============================================================
# CRÉATION DE L'IMAGE DU TABLEAU DES MOYENNES
# ============================================================

def creer_image_moyennes():

    largeur = 1536
    hauteur = 1024

    fond = Image.open(
        asset("background7.jpg")
    ).convert("RGBA")

    fond = fond.resize(
        (largeur, hauteur)
    )

    img = fond.copy()
    
    # ========================================================
    # DERNIÈRE JOURNÉE
    # ========================================================

    if donnees:

        derniere_date, derniere_temperature = max(
            donnees,
            key=lambda x: x[0]
        )

        mois_francais = [
            "janvier",
            "février",
            "mars",
            "avril",
            "mai",
            "juin",
            "juillet",
            "août",
            "septembre",
            "octobre",
            "novembre",
            "décembre"
        ]

        date_derniere_formatee = (
            f"{derniere_date.day} "
            f"{mois_francais[derniere_date.month - 1]} "
            f"{derniere_date.year}"
        )
        valeurs = []
        valeurs.append(
            (
                f"Dernière journée "
                f"({date_derniere_formatee})",
                f"{derniere_temperature:+.3f} °C"
            )
        )

    
    # ========================================================
    # PÉRIODES MOBILES
    # ========================================================

    periodes = [
        ("30 derniers jours", 30),
        ("60 derniers jours", 60),
        ("90 derniers jours", 90),
        ("180 derniers jours", 180),
        ("365 derniers jours", 365),
        ("730 derniers jours", 730),
        ("1095 derniers jours", 1095)
    ]

    

    for nom, nombre_jours in periodes:

        if len(temperatures) >= nombre_jours:

            moyenne = (
                sum(
                    temperatures[
                        -nombre_jours:
                    ]
                )
                / nombre_jours
            )

            valeurs.append(
                (
                    nom,
                    f"{moyenne:+.3f} °C"
                )
            )


    # ========================================================
    # ANNÉES CIVILES
    # ========================================================

    for annee in [2023, 2024, 2025, 2026]:

        moyenne = moyenne_annee(
            annee
        )

        if moyenne is not None:

            if annee == 2026:

                valeurs.append(
                    (
                        "2026 jusqu'à maintenant",
                        f"{moyenne:+.3f} °C"
                    )
                )

            else:

                valeurs.append(
                    (
                        f"Année {annee}",
                        f"{moyenne:+.3f} °C"
                    )
                )



    # ========================================================
    # CRÉATION DE L'IMAGE
    # ========================================================

    fig, ax = plt.subplots(
        figsize=(14, 9)
    )

    ax.imshow(img)
    ax.axis("off")


    # ========================================================
    # TITRE
    # ========================================================

    titre = ax.text(
        0.5,
        0.95,
        "MOYENNES DES TEMPÉRATURES MONDIALES",
        ha="center",
        va="center",
        fontsize=27,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    titre.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])            

    sous_titre = ax.text(
        0.5,
        0.905,
        "Anomalies par rapport à la moyenne préindustrielle",
        ha="center",
        va="center",
        fontsize=17,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    sous_titre.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    reference = ax.text(
        0.5,
        0.865,
        "1850-1900",
        ha="center",
        va="center",
        fontsize=17,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    reference.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])


    # ========================================================
    # DATE DES DONNÉES
    # ========================================================

    if dates_traitees:

        date_derniere_donnee = max(
            dates_traitees
        )

        mois_francais = [
            "janvier",
            "février",
            "mars",
            "avril",
            "mai",
            "juin",
            "juillet",
            "août",
            "septembre",
            "octobre",
            "novembre",
            "décembre"
        ]

        date_formatee = (
            f"{date_derniere_donnee.day} "
            f"{mois_francais[date_derniere_donnee.month - 1]} "
            f"{date_derniere_donnee.year}"
        )

        datetxt = ax.text(
            0.5,
            0.825,
            f"Données jusqu'au {date_formatee}",
            ha="center",
            va="center",
            fontsize=17,
            fontweight="bold",
            color="red",
            transform=ax.transAxes
        )

        datetxt.set_path_effects([
            path_effects.withStroke(
                linewidth=3,
                foreground="white"
            )
        ])

    # ========================================================
    # TABLEAU
    # ========================================================

    donnees_tableau = [
        [
            "Période",
            "Anomalie moyenne"
        ]
    ]

    for periode, valeur in valeurs:

        donnees_tableau.append(
            [
                periode,
                valeur
            ]
        )


    tableau = ax.table(
        cellText=donnees_tableau,
        cellLoc="center",
        colWidths=[
            0.55,
            0.35
        ],
        bbox=[
            0.10,
            0.13,
            0.80,
            0.67
        ]
    )

    tableau.auto_set_font_size(
        False
    )

    # Le tableau contient maintenant
    # davantage de lignes.
    tableau.set_fontsize(
        15
    )


    # ========================================================
    # MISE EN FORME DES CELLULES
    # ========================================================

    for (
        ligne,
        colonne
    ), cellule in tableau.get_celld().items():

        cellule.set_linewidth(
            1.5
        )

        cellule.set_facecolor(
            (0, 0, 0, 0.70)
        )

        cellule.set_edgecolor(
            "white"
        )

        cellule.set_text_props(
            color="white",
            fontsize=15
        )


        # ----------------------------------------------------
        # En-tête
        # ----------------------------------------------------

        if ligne == 0:

            cellule.set_facecolor(
                (0, 0, 0, 0.80)
            )

            cellule.set_text_props(
                color="white",
                fontweight="bold",
                fontsize=16
            )


        # ----------------------------------------------------
        # Valeurs
        # ----------------------------------------------------

        elif colonne == 1:

            # ------------------------------------------------
            # Valeurs supérieures à +1,500 °C en rouge
            # ------------------------------------------------

            texte_valeur = cellule.get_text().get_text()

            try:

                valeur_numerique = float(
                    texte_valeur
                    .replace("°C", "")
                    .replace("+", "")
                    .strip()
                )

                if valeur_numerique > 1.499:

                    cellule.set_text_props(
                        color="red",
                        fontweight="bold",
                        fontsize=16
                    )

                else:

                    cellule.set_text_props(
                        color="white",
                        fontweight="bold",
                        fontsize=16
                    )

            except ValueError:

                cellule.set_text_props(
                    color="white",
                    fontweight="bold",
                    fontsize=16
                )


    # ========================================================
    # SOURCE
    # ========================================================

    sourcetxt = ax.text(
            0.5,
            0.085,
            "Données : ERA5 / Copernicus Climate Pulse",
            ha="center",
            va="center",
            fontsize=17,
            fontweight="bold",
            color="red",
            transform=ax.transAxes
        )
    sourcetxt.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])
    conversion = ax.text(
        0.5,
        0.050,
        "Conversion : anomalie ERA5 1991-2020 + offset quotidien",
        ha="center",
        va="center",
        fontsize=14,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    conversion.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])  
    lientxt = ax.text(
        0.5,
        0.020,
        "https://sites.ecmwf.int/data/climatepulse/data/series/era5_daily_series_2t_global.csv",
        ha="center",
        va="center",
        fontsize=12,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    lientxt.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])     
                        
    # ========================================================
    # SAUVEGARDE
    # ========================================================

    chemin = os.path.join(
        dossier_images,
        "moyennes_climatiques.jpg"
    )

    plt.savefig(
        chemin,
        dpi=200,
        bbox_inches="tight",
        pad_inches=0,
        transparent=False
    )

    plt.close(fig)


    # ========================================================
    # AJOUT DU LOGO COPERNICUS
    # ========================================================

    image_finale = Image.open(
        chemin
    ).convert("RGBA")

    logo = Image.open(
        asset("huge.png")
    ).convert("RGBA")

    # Position :
    # 30 pixels du bord droit
    # et 30 pixels du bas

    x = (
        image_finale.width
        - logo.width
        - 30
    )

    y = (
        image_finale.height
        - logo.height
        - 30
    )

    image_finale.alpha_composite(
        logo,
        (x, y)
    )

    # Sauvegarde finale

    image_finale.convert("RGB").save(
        chemin,
        quality=50,
        optimize=True,
    )

    print()
    print(
        f"Image du tableau créée : {chemin}"
    )

# ============================================================
# CRÉATION DE LA DEUXIÈME IMAGE :
# MOYENNES CLIMATIQUES MENSUELLES
# ============================================================

def creer_image_moyennes_mensuelles():

    largeur = 1536
    hauteur = 1024

    # --------------------------------------------------------
    # FOND
    # --------------------------------------------------------

    fond = Image.open(
        asset("background7.jpg")
    ).convert("RGBA")

    fond = fond.resize(
        (largeur, hauteur)
    )

    img = fond.copy()

    # --------------------------------------------------------
    # NOMS DES MOIS
    # --------------------------------------------------------

    mois_francais = [
        "janvier",
        "février",
        "mars",
        "avril",
        "mai",
        "juin",
        "juillet",
        "août",
        "septembre",
        "octobre",
        "novembre",
        "décembre"
    ]

    # --------------------------------------------------------
    # CALCUL DES MOYENNES MENSUELLES
    # À partir de janvier 2025
    # --------------------------------------------------------

    moyennes_mensuelles = {}

    for date_obj, temperature in donnees:

        # On commence en janvier 2025
        if date_obj >= date(2025, 1, 1):

            cle = (
                date_obj.year,
                date_obj.month
            )

            if cle not in moyennes_mensuelles:
                moyennes_mensuelles[cle] = []

            moyennes_mensuelles[cle].append(
                temperature
            )

    # --------------------------------------------------------
    # TRANSFORMER LES LISTES EN MOYENNES
    # --------------------------------------------------------

    valeurs_mensuelles = []

    for (annee, mois), temperatures_mois in sorted(
        moyennes_mensuelles.items()
    ):

        moyenne = (
            sum(temperatures_mois)
            / len(temperatures_mois)
        )

        valeurs_mensuelles.append(
            (
                f"{mois_francais[mois - 1]} {annee}",
                moyenne
            )
        )

    # --------------------------------------------------------
    # CRÉATION DE LA FIGURE
    # --------------------------------------------------------

    fig, ax = plt.subplots(
        figsize=(14, 9)
    )

    ax.imshow(img)
    ax.axis("off")

    # --------------------------------------------------------
    # TITRE
    # --------------------------------------------------------

    titre = ax.text(
        0.5,
        0.95,
        "MOYENNES CLIMATIQUES MENSUELLES",
        ha="center",
        va="center",
        fontsize=27,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    titre.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # SOUS-TITRE
    # --------------------------------------------------------

    sous_titre = ax.text(
        0.5,
        0.905,
        "Anomalies mensuelles par rapport à la moyenne préindustrielle",
        ha="center",
        va="center",
        fontsize=17,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    sous_titre.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # RÉFÉRENCE
    # --------------------------------------------------------

    reference = ax.text(
        0.5,
        0.865,
        "1850-1900",
        ha="center",
        va="center",
        fontsize=17,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    reference.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # TABLEAU
    # --------------------------------------------------------

    donnees_tableau = [
        [
            "Mois",
            "Anomalie moyenne"
        ]
    ]

    for nom_mois, moyenne in valeurs_mensuelles:

        donnees_tableau.append(
            [
                nom_mois,
                f"{moyenne:+.3f} °C"
            ]
        )

    tableau = ax.table(
        cellText=donnees_tableau,
        cellLoc="center",
        colWidths=[
            0.50,
            0.35
        ],
        bbox=[
            0.10,
            0.13,
            0.80,
            0.70
        ]
    )

    tableau.auto_set_font_size(
        False
    )

    tableau.set_fontsize(
        15
    )

    # --------------------------------------------------------
    # MISE EN FORME
    # --------------------------------------------------------

    for (
        ligne,
        colonne
    ), cellule in tableau.get_celld().items():

        cellule.set_linewidth(
            1.5
        )

        cellule.set_facecolor(
            (0, 0, 0, 0.70)
        )

        cellule.set_edgecolor(
            "white"
        )

        cellule.set_text_props(
            color="white",
            fontsize=15
        )

        # ----------------------------------------------------
        # EN-TÊTE
        # ----------------------------------------------------

        if ligne == 0:

            cellule.set_facecolor(
                (0, 0, 0, 0.80)
            )

            cellule.set_text_props(
                color="white",
                fontweight="bold",
                fontsize=16
            )

        # ----------------------------------------------------
        # VALEURS
        # ----------------------------------------------------

        elif colonne == 1:

            texte_valeur = (
                cellule.get_text().get_text()
            )

            try:

                valeur_numerique = float(
                    texte_valeur
                    .replace("°C", "")
                    .replace("+", "")
                    .strip()
                )

                # Rouge au-dessus de +1.499 °C
                if valeur_numerique > 1.499:

                    cellule.set_text_props(
                        color="red",
                        fontweight="bold",
                        fontsize=16
                    )

                else:

                    cellule.set_text_props(
                        color="white",
                        fontweight="bold",
                        fontsize=16
                    )

            except ValueError:

                cellule.set_text_props(
                    color="white",
                    fontweight="bold",
                    fontsize=16
                )

    # --------------------------------------------------------
    # DATE DE LA DERNIÈRE DONNÉE
    # --------------------------------------------------------

    if dates_traitees:

        derniere_date = max(
            dates_traitees
        )

        date_formatee = (
            f"{derniere_date.day} "
            f"{mois_francais[derniere_date.month - 1]} "
            f"{derniere_date.year}"
        )

        datetxt = ax.text(
            0.5,
            0.095,
            f"Données jusqu'au {date_formatee}",
            ha="center",
            va="center",
            fontsize=15,
            fontweight="bold",
            color="red",
            transform=ax.transAxes
        )

        datetxt.set_path_effects([
            path_effects.withStroke(
                linewidth=3,
                foreground="white"
            )
        ])

    # --------------------------------------------------------
    # SOURCE
    # --------------------------------------------------------

    sourcetxt = ax.text(
        0.5,
        0.055,
        "Données : ERA5 / Copernicus Climate Pulse",
        ha="center",
        va="center",
        fontsize=14,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    sourcetxt.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # SAUVEGARDE
    # --------------------------------------------------------

    chemin_mensuel = os.path.join(
        dossier_images,
        "moyennes_mensuelles.jpg"
    )

    plt.savefig(
        chemin_mensuel,
        dpi=200,
        bbox_inches="tight",
        pad_inches=0,
        transparent=False
    )

    plt.close(fig)

    # --------------------------------------------------------
    # AJOUT DU LOGO COPERNICUS
    # --------------------------------------------------------

    image_finale = Image.open(
        chemin_mensuel
    ).convert("RGBA")

    logo = Image.open(
        asset("huge.png")
    ).convert("RGBA")

    x = (
        image_finale.width
        - logo.width
        - 30
    )

    y = (
        image_finale.height
        - logo.height
        - 30
    )

    image_finale.alpha_composite(
        logo,
        (x, y)
    )

    image_finale.convert("RGB").save(
        chemin_mensuel,
        quality=50,
        optimize=True,
    )

    print()
    print(
        f"Image des moyennes mensuelles créée : "
        f"{chemin_mensuel}"
    )
    



# ============================================================
# CRÉATION DE LA TROISIÈME IMAGE :
# ÉVOLUTION DES ANOMALIES QUOTIDIENNES
# ============================================================

def creer_image_anomalies_quotidiennes():

    largeur = 1536
    hauteur = 1024

    # --------------------------------------------------------
    # FOND
    # --------------------------------------------------------

    fond = Image.open(
        asset("background7.jpg")
    ).convert("RGBA")

    fond = fond.resize(
        (largeur, hauteur)
    )

    img = fond.copy()

    # --------------------------------------------------------
    # VÉRIFICATION DES DONNÉES
    # --------------------------------------------------------

    if not donnees:

        print(
            "Aucune donnée disponible pour le graphique quotidien."
        )

        return

    # --------------------------------------------------------
    # EXTRACTION DES DONNÉES
    # --------------------------------------------------------

    dates_graphique = [
        date_obj
        for date_obj, temperature in donnees
    ]

    temperatures_graphique = [
        temperature
        for date_obj, temperature in donnees
    ]

    # --------------------------------------------------------
    # CRÉATION DE LA FIGURE
    # --------------------------------------------------------

    fig, ax = plt.subplots(
        figsize=(14, 9)
    )

    # Image de fond
    ax.imshow(img)
    ax.axis("off")

    # Supprimer les graduations de l'axe principal
    ax.set_xticks([])
    ax.set_yticks([])

    # --------------------------------------------------------
    # ZONE DU GRAPHIQUE
    # --------------------------------------------------------

    graphique = ax.inset_axes([
        0.08,
        0.17,
        0.84,
        0.63
    ])

    # Fond transparent : le background5.jpg reste visible
    graphique.set_facecolor("none")
    graphique.patch.set_alpha(0)

    # --------------------------------------------------------
    # COURBE DES ANOMALIES
    # --------------------------------------------------------

    graphique.plot(
        dates_graphique,
        temperatures_graphique,
        color="white",
        linewidth=1.5
    )

    # --------------------------------------------------------
    # BORDURES DU GRAPHIQUE
    # --------------------------------------------------------

    for spine in graphique.spines.values():
        spine.set_color("white")
        spine.set_linewidth(1.5)
    # --------------------------------------------------------
    # LIGNE 0 °C
    # --------------------------------------------------------

    graphique.axhline(
        0,
        linestyle="--",
        linewidth=1.2
    )

    # --------------------------------------------------------
    # LIGNE +1,5 °C
    # --------------------------------------------------------

    graphique.axhline(
        1.5,
        color="red",
        linestyle="--",
        linewidth=2.5,
        label="+1,5 °C"
    )

    # --------------------------------------------------------
    # LIMITE +1,5 °C
    # --------------------------------------------------------

    graphique.set_ylim(
        min(temperatures_graphique) - 0.1,
        max(
            max(temperatures_graphique) + 0.1,
            1.7
        )
    )

    # --------------------------------------------------------
    # GRILLE
    # --------------------------------------------------------

    graphique.grid(
        True,
        alpha=0.30
    )

    # --------------------------------------------------------
    # AXES
    # --------------------------------------------------------

    graphique.set_xlabel(
        "Date",
        color="white",
        fontsize=13,
        fontweight="bold"
    )

    graphique.set_ylabel(
        "Anomalie de température (°C)",
        fontsize=13,
        color="white",
        fontweight="bold"
    )

    graphique.tick_params(
        axis="both",
        labelsize=11,
        colors="white",
        labelcolor="white"
    )

    graphique.xaxis.label.set_color("white")
    graphique.yaxis.label.set_color("white")

    for bordure in graphique.spines.values():
        bordure.set_color("white")

    # --------------------------------------------------------
    # LÉGENDE
    # --------------------------------------------------------

    graphique.legend(
        loc="upper left",
        fontsize=11
    )

    # --------------------------------------------------------
    # TITRE
    # --------------------------------------------------------

    titre = ax.text(
        0.5,
        0.95,
        "ÉVOLUTION DE L'ANOMALIE DE TEMPÉRATURE",
        ha="center",
        va="center",
        fontsize=27,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    titre.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # SOUS-TITRE
    # --------------------------------------------------------

    sous_titre = ax.text(
        0.5,
        0.905,
        "Anomalies quotidiennes par rapport à la moyenne préindustrielle",
        ha="center",
        va="center",
        fontsize=16,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    sous_titre.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # RÉFÉRENCE
    # --------------------------------------------------------

    reference = ax.text(
        0.5,
        0.865,
        "Référence : 1850-1900",
        ha="center",
        va="center",
        fontsize=16,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    reference.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # DATE DE LA DERNIÈRE DONNÉE
    # --------------------------------------------------------

    derniere_date = max(
        dates_graphique
    )

    mois_francais = [
        "janvier",
        "février",
        "mars",
        "avril",
        "mai",
        "juin",
        "juillet",
        "août",
        "septembre",
        "octobre",
        "novembre",
        "décembre"
    ]

    date_formatee = (
        f"{derniere_date.day} "
        f"{mois_francais[derniere_date.month - 1]} "
        f"{derniere_date.year}"
    )

    datetxt = ax.text(
        0.5,
        0.03,
        f"Données jusqu'au {date_formatee}",
        ha="center",
        va="center",
        fontsize=15,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    datetxt.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # SOURCE
    # --------------------------------------------------------

    sourcetxt = ax.text(
        0.5,
        0.06,
        "Données : ERA5 / Copernicus Climate Pulse",
        ha="center",
        va="center",
        fontsize=14,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    sourcetxt.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # SAUVEGARDE
    # --------------------------------------------------------

    chemin_quotidien = os.path.join(
        dossier_images,
        "03_anomalies_quotidiennes.jpg"
    )

    plt.savefig(
        chemin_quotidien,
        dpi=200,
        bbox_inches="tight",
        pad_inches=0,
        transparent=False
    )

    plt.close(fig)

    # --------------------------------------------------------
    # AJOUT DU LOGO COPERNICUS
    # --------------------------------------------------------

    image_finale = Image.open(
        chemin_quotidien
    ).convert("RGBA")

    logo = Image.open(
        asset("huge.png")
    ).convert("RGBA")

    x = (
        image_finale.width
        - logo.width
        - 30
    )

    y = (
        image_finale.height
        - logo.height
        - 30
    )

    image_finale.alpha_composite(
        logo,
        (x, y)
    )

    image_finale.convert("RGB").save(
        chemin_quotidien,
        quality=50,
        optimize=True,
    )

    print()
    print(
        f"Image des anomalies quotidiennes créée : "
        f"{chemin_quotidien}"
    )

# ============================================================
# CRÉATION DE LA QUATRIÈME IMAGE :
# COMPARAISON DES MOYENNES MOBILES
# ============================================================

def creer_image_comparaison_moyennes():

    largeur = 1536
    hauteur = 1024

    # --------------------------------------------------------
    # FOND
    # --------------------------------------------------------

    fond = Image.open(
        asset("background8.jpg")
    ).convert("RGBA")

    fond = fond.resize(
        (largeur, hauteur)
    )

    img = fond.copy()

    # --------------------------------------------------------
    # CALCUL DES MOYENNES MOBILES
    # --------------------------------------------------------

    periodes = [
        ("30 jours", 30),
        ("60 jours", 60),
        ("90 jours", 90),
        ("180 jours", 180),
        ("365 jours", 365),
        ("730 jours", 730),
        ("1095 jours", 1095)
    ]

    noms = []
    moyennes = []

    for nom, nombre_jours in periodes:

        if len(temperatures) >= nombre_jours:

            moyenne = (
                sum(
                    temperatures[
                        -nombre_jours:
                    ]
                )
                / nombre_jours
            )

            noms.append(nom)
            moyennes.append(moyenne)

    # --------------------------------------------------------
    # VÉRIFICATION
    # --------------------------------------------------------

    if not moyennes:

        print(
            "Pas assez de données pour créer "
            "le graphique des moyennes mobiles."
        )

        return

    # --------------------------------------------------------
    # CRÉATION DE LA FIGURE
    # --------------------------------------------------------

    fig = plt.figure(
        figsize=(15.36, 10.24)
    )

    ax = fig.add_axes([
        0,
        0,
        1,
        1
    ])

    # Image de fond
    ax.imshow(
        img,
        aspect="auto"
    )

    ax.axis("off")

    # --------------------------------------------------------
    # ZONE DU GRAPHIQUE
    # --------------------------------------------------------

    graphique = ax.inset_axes([
        0.12,
        0.19,
        0.76,
        0.55
    ])

    graphique.set_facecolor(
        "none"
    )

    graphique.patch.set_alpha(
        0
    )

    # --------------------------------------------------------
    # BARRES
    # --------------------------------------------------------
    positions = range(len(noms))

    barres = graphique.bar(
        positions,
        moyennes,
        width=0.65,
        color="white"
    )

    graphique.set_xticks(
        list(positions)
    )

    graphique.set_xticklabels(
        noms
    )
    # --------------------------------------------------------
    # LIGNE +1,5 °C
    # --------------------------------------------------------

    graphique.axhline(
        1.5,
        color="red",
        linestyle="--",
        linewidth=2.5,
        label="+1,5 °C"
    )

    # --------------------------------------------------------
    # LIGNE 0 °C
    # --------------------------------------------------------

    graphique.axhline(
        0,
        color="white",
        linestyle="--",
        linewidth=1.2
    )

    # --------------------------------------------------------
    # VALEURS AU-DESSUS DES BARRES
    # --------------------------------------------------------

    for barre, moyenne in zip(
        barres,
        moyennes
    ):

        graphique.text(
            barre.get_x()
            + barre.get_width() / 2,
            moyenne + 0.025,
            f"+{moyenne:.3f} °C",
            ha="center",
            va="bottom",
            fontsize=13,
            fontweight="bold",
            color="white"
        )

    # --------------------------------------------------------
    # LIMITES DE L'AXE Y
    # --------------------------------------------------------

    maximum = max(
        max(moyennes) + 0.20,
        2.1
    )

    graphique.set_ylim(
        0,
        maximum
    )

    # --------------------------------------------------------
    # GRILLE
    # --------------------------------------------------------

    graphique.grid(
        axis="y",
        alpha=0.30
    )

    # --------------------------------------------------------
    # AXES
    # --------------------------------------------------------

    graphique.set_ylabel(
        "Anomalie de température (°C)",
        color="white",
        fontsize=14,
        fontweight="bold"
    )

    graphique.tick_params(
        axis="x",
        colors="white",
        labelsize=13
    )

    graphique.tick_params(
        axis="y",
        colors="white",
        labelsize=12
    )

    # --------------------------------------------------------
    # BORDURES
    # --------------------------------------------------------

    for spine in graphique.spines.values():

        spine.set_color(
            "white"
        )

        spine.set_linewidth(
            1.5
        )

    # --------------------------------------------------------
    # LÉGENDE
    # --------------------------------------------------------

    graphique.legend(
        loc="upper left",
        fontsize=11
    )

    # --------------------------------------------------------
    # TITRE
    # --------------------------------------------------------

    titre = ax.text(
        0.5,
        0.95,
        "COMPARAISON DES MOYENNES MOBILES",
        ha="center",
        va="center",
        fontsize=27,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    titre.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # SOUS-TITRE
    # --------------------------------------------------------

    sous_titre = ax.text(
        0.5,
        0.905,
        "Anomalies moyennes par rapport à la moyenne préindustrielle",
        ha="center",
        va="center",
        fontsize=16,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    sous_titre.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # RÉFÉRENCE
    # --------------------------------------------------------

    reference = ax.text(
        0.5,
        0.865,
        "Référence : 1850-1900",
        ha="center",
        va="center",
        fontsize=16,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    reference.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # DATE DE LA DERNIÈRE DONNÉE
    # --------------------------------------------------------

    derniere_date = max(
        dates_traitees
    )

    mois_francais = [
        "janvier",
        "février",
        "mars",
        "avril",
        "mai",
        "juin",
        "juillet",
        "août",
        "septembre",
        "octobre",
        "novembre",
        "décembre"
    ]

    date_formatee = (
        f"{derniere_date.day} "
        f"{mois_francais[derniere_date.month - 1]} "
        f"{derniere_date.year}"
    )

    datetxt = ax.text(
        0.5,
        0.095,
        f"Données jusqu'au {date_formatee}",
        ha="center",
        va="center",
        fontsize=15,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    datetxt.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # SOURCE
    # --------------------------------------------------------

    sourcetxt = ax.text(
        0.5,
        0.06,
        "Données : ERA5 / Copernicus Climate Pulse",
        ha="center",
        va="center",
        fontsize=14,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    sourcetxt.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # SAUVEGARDE
    # --------------------------------------------------------

    chemin_comparaison = os.path.join(
        dossier_images,
        "04_comparaison_moyennes_mobiles.jpg"
    )

    plt.savefig(
        chemin_comparaison,
        dpi=200,
        bbox_inches=None,
        pad_inches=0,
        transparent=False
    )

    plt.close(fig)

    # --------------------------------------------------------
    # AJOUT DU LOGO COPERNICUS
    # --------------------------------------------------------

    image_finale = Image.open(
        chemin_comparaison
    ).convert("RGBA")

    logo = Image.open(
        asset("huge.png")
    ).convert("RGBA")

    x = (
        image_finale.width
        - logo.width
        - 30
    )

    y = (
        image_finale.height
        - logo.height
        - 30
    )

    image_finale.alpha_composite(
        logo,
        (x, y)
    )

    image_finale.convert("RGB").save(
        chemin_comparaison,
        quality=50,
        optimize=True,
    )

    print()
    print(
        f"Image de comparaison des moyennes mobiles créée : "
        f"{chemin_comparaison}"
    )

# ============================================================
# CRÉATION DE LA CINQUIÈME IMAGE :
# 15 DERNIÈRES JOURNÉES
# ============================================================

def creer_image_15_derniers_jours():

    largeur = 1536
    hauteur = 1024

    # --------------------------------------------------------
    # FOND
    # --------------------------------------------------------

    fond = Image.open(
        asset("background7.jpg")
    ).convert("RGBA")

    fond = fond.resize(
        (largeur, hauteur)
    )

    img = fond.copy()

    # --------------------------------------------------------
    # VÉRIFICATION DES DONNÉES
    # --------------------------------------------------------

    if not donnees:

        print(
            "Aucune donnée disponible pour les 15 dernières journées."
        )

        return

    # --------------------------------------------------------
    # PRENDRE LES 15 DERNIÈRES DONNÉES
    # --------------------------------------------------------

    donnees_15 = sorted(
        donnees,
        key=lambda x: x[0],
        reverse=True
    )[:15]

    # --------------------------------------------------------
    # NOMS DES MOIS
    # --------------------------------------------------------

    mois_francais = [
        "janvier",
        "février",
        "mars",
        "avril",
        "mai",
        "juin",
        "juillet",
        "août",
        "septembre",
        "octobre",
        "novembre",
        "décembre"
    ]

    # --------------------------------------------------------
    # CRÉATION DU TABLEAU
    # --------------------------------------------------------

    donnees_tableau = [
        [
            "Date",
            "Anomalie"
        ]
    ]

    for date_obj, temperature in donnees_15:

        date_formatee = (
            f"{date_obj.day} "
            f"{mois_francais[date_obj.month - 1]} "
            f"{date_obj.year}"
        )

        donnees_tableau.append(
            [
                date_formatee,
                f"{temperature:+.3f} °C"
            ]
        )

    # --------------------------------------------------------
    # CRÉATION DE LA FIGURE
    # --------------------------------------------------------

    fig = plt.figure(
        figsize=(15.36, 10.24)
    )

    ax = fig.add_axes([
        0,
        0,
        1,
        1
    ])

    ax.imshow(
        img,
        aspect="auto"
    )

    ax.axis("off")

    # --------------------------------------------------------
    # TITRE
    # --------------------------------------------------------

    titre = ax.text(
        0.5,
        0.95,
        "LES 15 DERNIÈRES JOURNÉES",
        ha="center",
        va="center",
        fontsize=27,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    titre.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # SOUS-TITRE
    # --------------------------------------------------------

    sous_titre = ax.text(
        0.5,
        0.905,
        "Anomalies quotidiennes par rapport à la moyenne préindustrielle",
        ha="center",
        va="center",
        fontsize=16,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    sous_titre.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # RÉFÉRENCE
    # --------------------------------------------------------

    reference = ax.text(
        0.5,
        0.865,
        "Référence : 1850-1900",
        ha="center",
        va="center",
        fontsize=16,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    reference.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # TABLEAU
    # --------------------------------------------------------

    tableau = ax.table(
        cellText=donnees_tableau,
        cellLoc="center",
        colWidths=[
            0.45,
            0.30
        ],
        bbox=[
            0.125,
            0.16,
            0.75,
            0.66
        ]
    )

    tableau.auto_set_font_size(
        False
    )

    tableau.set_fontsize(
        15
    )

    # --------------------------------------------------------
    # MISE EN FORME DES CELLULES
    # --------------------------------------------------------

    for (
        ligne,
        colonne
    ), cellule in tableau.get_celld().items():

        cellule.set_linewidth(
            1.5
        )

        cellule.set_facecolor(
            (0, 0, 0, 0.70)
        )

        cellule.set_edgecolor(
            "white"
        )

        cellule.set_text_props(
            color="white",
            fontsize=15
        )

        # ----------------------------------------------------
        # EN-TÊTE
        # ----------------------------------------------------

        if ligne == 0:

            cellule.set_facecolor(
                (0, 0, 0, 0.80)
            )

            cellule.set_text_props(
                color="white",
                fontweight="bold",
                fontsize=17
            )

        # ----------------------------------------------------
        # VALEURS
        # ----------------------------------------------------

        elif colonne == 1:

            texte_valeur = (
                cellule.get_text().get_text()
            )

            try:

                valeur_numerique = float(
                    texte_valeur
                    .replace("°C", "")
                    .replace("+", "")
                    .strip()
                )

                # Rouge au-dessus de +1,499 °C
                if valeur_numerique > 1.499:

                    cellule.set_text_props(
                        color="red",
                        fontweight="bold",
                        fontsize=16
                    )

                else:

                    cellule.set_text_props(
                        color="white",
                        fontweight="bold",
                        fontsize=16
                    )

            except ValueError:

                cellule.set_text_props(
                    color="white",
                    fontweight="bold",
                    fontsize=16
                )

    # --------------------------------------------------------
    # SOURCE
    # --------------------------------------------------------

    sourcetxt = ax.text(
        0.5,
        0.105,
        "Données : ERA5 / Copernicus Climate Pulse",
        ha="center",
        va="center",
        fontsize=14,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    sourcetxt.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # DATE DE LA DERNIÈRE DONNÉE
    # --------------------------------------------------------

    derniere_date = donnees_15[0][0]

    date_derniere_formatee = (
        f"{derniere_date.day} "
        f"{mois_francais[derniere_date.month - 1]} "
        f"{derniere_date.year}"
    )

    datetxt = ax.text(
        0.5,
        0.07,
        f"Données jusqu'au {date_derniere_formatee}",
        ha="center",
        va="center",
        fontsize=14,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    datetxt.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # SAUVEGARDE
    # --------------------------------------------------------

    chemin_15_jours = os.path.join(
        dossier_images,
        "05_15_derniers_jours.jpg"
    )

    plt.savefig(
        chemin_15_jours,
        dpi=200,
        bbox_inches=None,
        pad_inches=0,
        transparent=False
    )

    plt.close(fig)

    # --------------------------------------------------------
    # AJOUT DU LOGO COPERNICUS
    # --------------------------------------------------------

    image_finale = Image.open(
        chemin_15_jours
    ).convert("RGBA")

    logo = Image.open(
        asset("huge.png")
    ).convert("RGBA")

    x = (
        image_finale.width
        - logo.width
        - 30
    )

    y = (
        image_finale.height
        - logo.height
        - 30
    )

    image_finale.alpha_composite(
        logo,
        (x, y)
    )

    image_finale.convert("RGB").save(
        chemin_15_jours,
        quality=50,
        optimize=True,
    )

    print()
    print(
        f"Image des 15 dernières journées créée : "
        f"{chemin_15_jours}"
    )


# ============================================================
# CRÉATION DE L'IMAGE DES RECORDS CLIMATIQUES
# ============================================================

def creer_image_records_climatiques():

    largeur = 1536
    hauteur = 1024

    fond = Image.open(
        asset("background5.jpg")
    ).convert("RGBA")

    fond = fond.resize(
        (largeur, hauteur)
    )

    img = fond.copy()

    # ========================================================
    # MOIS FRANÇAIS
    # ========================================================

    mois_francais = [
        "janvier",
        "février",
        "mars",
        "avril",
        "mai",
        "juin",
        "juillet",
        "août",
        "septembre",
        "octobre",
        "novembre",
        "décembre"
    ]

    # ========================================================
    # VÉRIFICATION DES DONNÉES
    # ========================================================

    if not donnees:
        print("Aucune donnée disponible pour créer l'image des records.")
        return

    # ========================================================
    # DATE LA PLUS RÉCENTE
    # ========================================================

    derniere_date = max(
        date_obj
        for date_obj, temperature in donnees
    )

    # ========================================================
    # 1. MOYENNES MENSUELLES DES 5 DERNIÈRES ANNÉES
    # ========================================================

    annee_fin = derniere_date.year
    annee_debut = annee_fin - 4

    moyennes_mensuelles = {}

    for date_obj, temperature in donnees:

        if annee_debut <= date_obj.year <= annee_fin:

            cle = (
                date_obj.year,
                date_obj.month
            )

            if cle not in moyennes_mensuelles:
                moyennes_mensuelles[cle] = []

            moyennes_mensuelles[cle].append(
                temperature
            )

    moyennes_mensuelles_calculees = []

    for (annee, mois), temperatures_mois in moyennes_mensuelles.items():

        if temperatures_mois:

            moyenne = (
                sum(temperatures_mois)
                / len(temperatures_mois)
            )

            moyennes_mensuelles_calculees.append(
                (
                    moyenne,
                    annee,
                    mois,
                    len(temperatures_mois)
                )
            )

    # Classer de la plus chaude à la moins chaude
    moyennes_mensuelles_calculees.sort(
        key=lambda x: x[0],
        reverse=True
    )

    top_3_mois = moyennes_mensuelles_calculees[:3]

    # ========================================================
    # 2. CINQ JOURNÉES LES PLUS CHAUDES DEPUIS LE DÉBUT
    # ========================================================

    top_5_jours = sorted(
        donnees,
        key=lambda x: x[1],
        reverse=True
    )[:5]

    # ========================================================
    # 3. JOURNÉE LA PLUS FROIDE DES 365 DERNIERS JOURS
    # ========================================================

    date_limite = (
        derniere_date
        - timedelta(days=365)
    )

    donnees_derniere_annee = [
        (date_obj, temperature)
        for date_obj, temperature in donnees
        if date_limite <= date_obj <= derniere_date
    ]

    if donnees_derniere_annee:

        journee_minimum = min(
            donnees_derniere_annee,
            key=lambda x: x[1]
        )

    else:

        journee_minimum = None

    # ========================================================
    # CONSTRUCTION DU TABLEAU
    # ========================================================

    donnees_tableau = [
        [
            "RECORD CLIMATIQUE",
            "DATE / PÉRIODE",
            "ANOMALIE"
        ]
    ]

    # --------------------------------------------------------
    # TOP 3 MOYENNES MENSUELLES
    # --------------------------------------------------------

    noms_top = [
        "1er - PLUS HAUTE MOYENNE MENSUELLE",
        "2e - PLUS HAUTE MOYENNE MENSUELLE",
        "3e - PLUS HAUTE MOYENNE MENSUELLE"
    ]

    for i, (
        moyenne,
        annee,
        mois,
        nombre_jours
    ) in enumerate(top_3_mois):

        date_mois = (
            f"{mois_francais[mois - 1]} "
            f"{annee}"
        )

        donnees_tableau.append(
            [
                noms_top[i],
                date_mois,
                f"{moyenne:+.3f} °C"
            ]
        )

    # --------------------------------------------------------
    # SÉPARATEUR
    # --------------------------------------------------------

    donnees_tableau.append(
        [
            "— 5 JOURNÉES LES PLUS CHAUDES —",
            "",
            ""
        ]
    )

    # --------------------------------------------------------
    # TOP 5 JOURNÉES
    # --------------------------------------------------------

    noms_jours = [
        "1re journée la plus chaude",
        "2e journée la plus chaude",
        "3e journée la plus chaude",
        "4e journée la plus chaude",
        "5e journée la plus chaude"
    ]

    for i, (
        date_obj,
        temperature
    ) in enumerate(top_5_jours):

        date_formatee = (
            f"{date_obj.day} "
            f"{mois_francais[date_obj.month - 1]} "
            f"{date_obj.year}"
        )

        donnees_tableau.append(
            [
                noms_jours[i],
                date_formatee,
                f"{temperature:+.3f} °C"
            ]
        )

    # --------------------------------------------------------
    # SÉPARATEUR
    # --------------------------------------------------------

    donnees_tableau.append(
        [
            "— JOURNÉE LA PLUS FROIDE —",
            "",
            ""
        ]
    )

    # --------------------------------------------------------
    # MINIMUM DES 365 DERNIERS JOURS
    # --------------------------------------------------------

    if journee_minimum is not None:

        date_minimum, temperature_minimum = (
            journee_minimum
        )

        date_formatee = (
            f"{date_minimum.day} "
            f"{mois_francais[date_minimum.month - 1]} "
            f"{date_minimum.year}"
        )

        donnees_tableau.append(
            [
                "❄️ PLUS BASSE JOURNÉE DES 365 DERNIERS JOURS",
                date_formatee,
                f"{temperature_minimum:+.3f} °C"
            ]
        )

    # ========================================================
    # CRÉATION DU GRAPHIQUE
    # ========================================================

    fig, ax = plt.subplots(
        figsize=(14, 9)
    )

    ax.imshow(img)
    ax.axis("off")

    # ========================================================
    # TITRE
    # ========================================================

    titre = ax.text(
        0.5,
        0.955,
        "RECORDS DES TEMPÉRATURES MONDIALES",
        ha="center",
        va="center",
        fontsize=28,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    titre.set_path_effects([
        path_effects.withStroke(
            linewidth=2,
            foreground="white"
        )
    ])

    # ========================================================
    # SOUS-TITRE
    # ========================================================

    sous_titre = ax.text(
        0.5,
        0.915,
        "Anomalies par rapport à la moyenne préindustrielle",
        ha="center",
        va="center",
        fontsize=17,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    sous_titre.set_path_effects([
        path_effects.withStroke(
            linewidth=1,
            foreground="white"
        )
    ])

    # ========================================================
    # PÉRIODE DES 5 ANS
    # ========================================================

    periode_txt = ax.text(
        0.5,
        0.880,
        f"Records mensuels : {annee_debut} à {annee_fin}",
        ha="center",
        va="center",
        fontsize=16,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    periode_txt.set_path_effects([
        path_effects.withStroke(
            linewidth=1,
            foreground="white"
        )
    ])

    # ========================================================
    # TABLEAU
    # ========================================================

    tableau = ax.table(
        cellText=donnees_tableau,
        cellLoc="center",
        colWidths=[
            0.46,
            0.25,
            0.19
        ],
        bbox=[
            0.05,
            0.105,
            0.90,
            0.74
        ]
    )

    tableau.auto_set_font_size(
        False
    )

    tableau.set_fontsize(
        13
    )

    # ========================================================
    # MISE EN FORME
    # ========================================================

    nombre_lignes = len(donnees_tableau)

    for (
        ligne,
        colonne
    ), cellule in tableau.get_celld().items():

        cellule.set_linewidth(
            1.5
        )

        cellule.set_edgecolor(
            "white"
        )

        cellule.set_facecolor(
            (0, 0, 0, 0.70)
        )

        cellule.set_text_props(
            color="white",
            fontsize=13
        )

        # ----------------------------------------------------
        # EN-TÊTE
        # ----------------------------------------------------

        if ligne == 0:

            cellule.set_facecolor(
                (0, 0, 0, 0.85)
            )

            cellule.set_text_props(
                color="white",
                fontweight="bold",
                fontsize=15
            )

        # ----------------------------------------------------
        # LIGNES SÉPARATRICES
        # ----------------------------------------------------

        elif (
            colonne == 0
            and (
                "5 JOURNÉES" in str(
                    donnees_tableau[ligne][0]
                )
                or "JOURNÉE LA PLUS FROIDE" in str(
                    donnees_tableau[ligne][0]
                )
            )
        ):

            cellule.set_facecolor(
                (0, 0, 0, 0.85)
            )

            cellule.set_text_props(
                color="white",
                fontweight="bold",
                fontsize=14
            )

        # ----------------------------------------------------
        # COLONNE TEMPÉRATURE
        # ----------------------------------------------------

        elif colonne == 2:

            cellule.set_text_props(
                color="white",
                fontweight="bold",
                fontsize=15
            )

    # ========================================================
    # SOURCE
    # ========================================================

    sourcetxt = ax.text(
        0.5,
        0.065,
        "Données : ERA5 / Copernicus Climate Pulse",
        ha="center",
        va="center",
        fontsize=16,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    sourcetxt.set_path_effects([
        path_effects.withStroke(
            linewidth=1,
            foreground="white"
        )
    ])

    conversion = ax.text(
        0.5,
        0.035,
        "Anomalies converties vers la référence préindustrielle 1850-1900",
        ha="center",
        va="center",
        fontsize=13,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    conversion.set_path_effects([
        path_effects.withStroke(
            linewidth=1,
            foreground="white"
        )
    ])

    # ========================================================
    # SAUVEGARDE
    # ========================================================

    chemin_records = os.path.join(
        dossier_images,
        "records_climatiques.jpg"
    )

    plt.savefig(
        chemin_records,
        dpi=200,
        bbox_inches="tight",
        pad_inches=0,
        transparent=False
    )

    plt.close(fig)

    # ========================================================
    # AJOUT DU LOGO COPERNICUS
    # ========================================================

    image_finale = Image.open(
        chemin_records
    ).convert("RGBA")

    logo = Image.open(
        asset("huge.png")
    ).convert("RGBA")

    x = (
        image_finale.width
        - logo.width
        - 30
    )

    y = (
        image_finale.height
        - logo.height
        - 30
    )

    image_finale.alpha_composite(
        logo,
        (x, y)
    )

    image_finale.convert("RGB").save(
        chemin_records,
        quality=50,
        optimize=True,
    )

    # ========================================================
    # AFFICHAGE DES RECORDS DANS LA CONSOLE
    # ========================================================

    print()
    print("============================================================")
    print("RECORDS CLIMATIQUES")
    print("============================================================")

    print()
    print("TOP 3 MOYENNES MENSUELLES DES 5 DERNIÈRES ANNÉES")

    for i, (
        moyenne,
        annee,
        mois,
        nombre_jours
    ) in enumerate(top_3_mois, 1):

        print(
            f"{i}. "
            f"{mois_francais[mois - 1]} {annee} : "
            f"+{moyenne:.3f} °C"
        )

    print()
    print("TOP 5 JOURNÉES LES PLUS CHAUDES DEPUIS LE DÉBUT")

    for i, (
        date_obj,
        temperature
    ) in enumerate(top_5_jours, 1):

        print(
            f"{i}. "
            f"{date_obj} : "
            f"+{temperature:.3f} °C"
        )

    if journee_minimum is not None:

        print()
        print(
            "JOURNÉE LA PLUS FROIDE DES 365 DERNIERS JOURS"
        )

        print(
            f"{journee_minimum[0]} : "
            f"{journee_minimum[1]:+.3f} °C"
        )

    print()
    print(
        f"Image des records créée : {chemin_records}"
    )



# ============================================================
# CRÉATION DE LA SIXIÈME IMAGE :
# ÉVOLUTION DES MOYENNES MENSUELLES DEPUIS 2022
# ============================================================

def creer_image_evolution_mensuelle_2022():

    largeur = 1536
    hauteur = 1024

    # --------------------------------------------------------
    # FOND
    # --------------------------------------------------------

    fond = Image.open(
        asset("background6.jpg")
    ).convert("RGBA")

    fond = fond.resize(
        (largeur, hauteur)
    )

    img = fond.copy()

    # --------------------------------------------------------
    # VÉRIFICATION DES DONNÉES
    # --------------------------------------------------------

    if not donnees:

        print(
            "Aucune donnée disponible pour le graphique mensuel."
        )

        return

    # --------------------------------------------------------
    # DATE DE DÉBUT
    # --------------------------------------------------------

    date_debut = date(
        2022,
        1,
        1
    )

    # --------------------------------------------------------
    # CALCUL DES MOYENNES MENSUELLES
    # --------------------------------------------------------

    moyennes_mensuelles = {}

    for date_obj, temperature in donnees:

        # À partir de janvier 2022
        if date_obj >= date_debut:

            cle = (
                date_obj.year,
                date_obj.month
            )

            if cle not in moyennes_mensuelles:

                moyennes_mensuelles[cle] = []

            moyennes_mensuelles[cle].append(
                temperature
            )

    # --------------------------------------------------------
    # TRANSFORMATION EN MOYENNES
    # --------------------------------------------------------

    donnees_mensuelles = []

    for (
        annee,
        mois
    ), temperatures_mois in sorted(
        moyennes_mensuelles.items()
    ):

        if temperatures_mois:

            moyenne = (
                sum(temperatures_mois)
                / len(temperatures_mois)
            )

            donnees_mensuelles.append(
                (
                    date(
                        annee,
                        mois,
                        1
                    ),
                    moyenne
                )
            )

    # --------------------------------------------------------
    # VÉRIFICATION
    # --------------------------------------------------------

    if not donnees_mensuelles:

        print(
            "Aucune moyenne mensuelle disponible depuis 2022."
        )

        return

    # --------------------------------------------------------
    # EXTRACTION DES DONNÉES POUR LE GRAPHIQUE
    # --------------------------------------------------------

    dates_mensuelles = [
        element[0]
        for element in donnees_mensuelles
    ]

    moyennes = [
        element[1]
        for element in donnees_mensuelles
    ]

    # --------------------------------------------------------
    # CRÉATION DE LA FIGURE
    # --------------------------------------------------------

    fig = plt.figure(
        figsize=(15.36, 10.24)
    )

    ax = fig.add_axes([
        0,
        0,
        1,
        1
    ])

    # Fond
    ax.imshow(
        img,
        aspect="auto"
    )

    ax.axis("off")

    # --------------------------------------------------------
    # ZONE DU GRAPHIQUE
    # --------------------------------------------------------

    graphique = ax.inset_axes([
        0.075,
        0.19,
        0.85,
        0.57
    ])

    graphique.set_facecolor(
        "none"
    )

    graphique.patch.set_alpha(
        0
    )

    # --------------------------------------------------------
    # COURBE
    # --------------------------------------------------------

    graphique.plot(
        dates_mensuelles,
        moyennes,
        color="white",
        linewidth=2.0,
        marker="o",
        markersize=5,
        markerfacecolor="orange",
        markeredgecolor="orange"
    )

    # --------------------------------------------------------
    # COLORATION DES POINTS AU-DESSUS DE +1,5 °C
    # --------------------------------------------------------

    for date_mois, moyenne in donnees_mensuelles:

        if moyenne > 1.499:

            graphique.plot(
                date_mois,
                moyenne,
                marker="o",
                markersize=7,
                color="red"
            )

    # --------------------------------------------------------
    # VALEURS AU-DESSUS DES POINTS
    # --------------------------------------------------------

    for date_mois, moyenne in donnees_mensuelles:

        # Afficher seulement les valeurs > +1,5 °C
        # pour éviter de surcharger le graphique.

        if moyenne > 1.499:

            graphique.annotate(
                f"+{moyenne:.3f}",
                (
                    date_mois,
                    moyenne
                ),
                xytext=(
                    0,
                    9
                ),
                textcoords="offset points",
                ha="center",
                va="bottom",
                fontsize=9,
                fontweight="bold",
                color="red"
            )

    # --------------------------------------------------------
    # LIGNE +1,5 °C
    # --------------------------------------------------------

    graphique.axhline(
        1.5,
        color="red",
        linestyle="--",
        linewidth=2.5,
        label="+1,5 °C"
    )

    # --------------------------------------------------------
    # LIGNE 0 °C
    # --------------------------------------------------------

    graphique.axhline(
        0,
        color="white",
        linestyle="--",
        linewidth=1.2
    )

    # --------------------------------------------------------
    # LIMITES DE L'AXE Y
    # --------------------------------------------------------

    minimum = min(
        moyennes
    )

    maximum = max(
        max(moyennes) + 0.15,
        1.7
    )

    graphique.set_ylim(
        minimum - 0.15,
        maximum
    )

    # --------------------------------------------------------
    # GRILLE
    # --------------------------------------------------------

    graphique.grid(
        True,
        alpha=0.30
    )

    # --------------------------------------------------------
    # BORDURES
    # --------------------------------------------------------

    for spine in graphique.spines.values():

        spine.set_color(
            "white"
        )

        spine.set_linewidth(
            1.5
        )

    # --------------------------------------------------------
    # AXE X
    # --------------------------------------------------------

    graphique.set_xlabel(
        "Mois",
        color="white",
        fontsize=14,
        fontweight="bold"
    )

    # --------------------------------------------------------
    # AXE Y
    # --------------------------------------------------------

    graphique.set_ylabel(
        "Anomalie moyenne mensuelle (°C)",
        color="white",
        fontsize=14,
        fontweight="bold"
    )

    # --------------------------------------------------------
    # FORMAT DES DATES
    # --------------------------------------------------------

    graphique.xaxis.set_major_formatter(
        plt.matplotlib.dates.DateFormatter(
            "%m-%Y"
        )
    )

    # --------------------------------------------------------
    # UNE ÉTIQUETTE TOUS LES 3 MOIS
    # --------------------------------------------------------
    # Cela évite que les 57 mois se chevauchent.
    # Les données restent toutes présentes.

    graphique.xaxis.set_major_locator(
        plt.matplotlib.dates.MonthLocator(
            interval=3
        )
    )

    graphique.tick_params(
        axis="x",
        colors="white",
        labelsize=10,
        rotation=45
    )

    graphique.tick_params(
        axis="y",
        colors="white",
        labelsize=11
    )

    # --------------------------------------------------------
    # COULEUR DES ÉTIQUETTES
    # --------------------------------------------------------

    for etiquette in graphique.get_xticklabels():

        etiquette.set_color(
            "white"
        )

    for etiquette in graphique.get_yticklabels():

        etiquette.set_color(
            "white"
        )

    # --------------------------------------------------------
    # LÉGENDE
    # --------------------------------------------------------

    graphique.legend(
        loc="upper left",
        fontsize=11
    )

    # --------------------------------------------------------
    # TITRE
    # --------------------------------------------------------

    titre = ax.text(
        0.5,
        0.95,
        "ÉVOLUTION DES TEMPÉRATURES MOYENNES MENSUELLES",
        ha="center",
        va="center",
        fontsize=27,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    titre.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # SOUS-TITRE
    # --------------------------------------------------------

    sous_titre = ax.text(
        0.5,
        0.905,
        "Anomalies mensuelles par rapport à la moyenne préindustrielle",
        ha="center",
        va="center",
        fontsize=16,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    sous_titre.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # RÉFÉRENCE
    # --------------------------------------------------------

    reference = ax.text(
        0.5,
        0.865,
        "Référence : 1850-1900",
        ha="center",
        va="center",
        fontsize=16,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    reference.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # PÉRIODE
    # --------------------------------------------------------

    derniere_date = dates_mensuelles[-1]

    periode = ax.text(
        0.5,
        0.825,
        (
            f"Janvier 2022 à "
            f"{derniere_date.month:02d}-{derniere_date.year}"
        ),
        ha="center",
        va="center",
        fontsize=15,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    periode.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # DATE DES DONNÉES
    # --------------------------------------------------------

    derniere_date_reelle = max(
        dates_traitees
    )

    mois_francais = [
        "janvier",
        "février",
        "mars",
        "avril",
        "mai",
        "juin",
        "juillet",
        "août",
        "septembre",
        "octobre",
        "novembre",
        "décembre"
    ]

    date_formatee = (
        f"{derniere_date_reelle.day} "
        f"{mois_francais[derniere_date_reelle.month - 1]} "
        f"{derniere_date_reelle.year}"
    )

    datetxt = ax.text(
        0.5,
        0.095,
        f"Données jusqu'au {date_formatee}",
        ha="center",
        va="center",
        fontsize=14,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    datetxt.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # SOURCE
    # --------------------------------------------------------

    sourcetxt = ax.text(
        0.5,
        0.055,
        "Données : ERA5 / Copernicus Climate Pulse",
        ha="center",
        va="center",
        fontsize=14,
        fontweight="bold",
        color="red",
        transform=ax.transAxes
    )

    sourcetxt.set_path_effects([
        path_effects.withStroke(
            linewidth=3,
            foreground="white"
        )
    ])

    # --------------------------------------------------------
    # SAUVEGARDE
    # --------------------------------------------------------

    chemin_evolution = os.path.join(
        dossier_images,
        "06_evolution_mensuelle_2022.jpg"
    )

    plt.savefig(
        chemin_evolution,
        dpi=200,
        bbox_inches=None,
        pad_inches=0,
        transparent=False
    )

    plt.close(fig)

    # --------------------------------------------------------
    # AJOUT DU LOGO COPERNICUS
    # --------------------------------------------------------

    image_finale = Image.open(
        chemin_evolution
    ).convert("RGBA")

    logo = Image.open(
        asset("huge.png")
    ).convert("RGBA")

    x = (
        image_finale.width
        - logo.width
        - 30
    )

    y = (
        image_finale.height
        - logo.height
        - 30
    )

    image_finale.alpha_composite(
        logo,
        (x, y)
    )

    image_finale.convert("RGB").save(
        chemin_evolution,
        quality=50,
        optimize=True,
    )

    # --------------------------------------------------------
    # AFFICHAGE CONSOLE
    # --------------------------------------------------------

    print()
    print(
        "============================================================"
    )

    print(
        "ÉVOLUTION DES MOYENNES MENSUELLES DEPUIS 2022"
    )

    print(
        "============================================================"
    )

    print(
        f"Nombre de mois : "
        f"{len(donnees_mensuelles)}"
    )

    print(
        f"Premier mois : "
        f"{dates_mensuelles[0].strftime('%m-%Y')}"
    )

    print(
        f"Dernier mois : "
        f"{dates_mensuelles[-1].strftime('%m-%Y')}"
    )

    print()

    print(
        f"Image créée : "
        f"{chemin_evolution}"
    )


# ============================================================
# EXPORT JSON DES DONNÉES DU TABLEAU DE BORD
# ============================================================
# Contrairement aux 7 images (illisibles pour un lecteur d'écran ou un
# script), ce fichier expose en JSON tous les chiffres calculés plus
# haut : dernière anomalie, moyennes mobiles, moyennes annuelles et
# mensuelles, série quotidienne récente, records et méthodologie. Lu
# par ClimatController::index() (app/Http/Controllers/ClimatController.php)
# pour alimenter le gros indicateur, les cartes de moyennes mobiles, le
# calendrier et les descriptions détaillées de chaque image de la page
# /climat.

def lire_nino34():
    """Dernière valeur quotidienne de Niño 3.4 (NOAA OISST v2.1).

    Lit data/nino34_daily.csv du dépôt hausfath/climat-dashboard (mis à jour
    chaque jour par leur tâche planifiée). Colonnes : date, nino34 (°C),
    nino34_anom (anomalie vs 1991-2020, °C), roni_anom (°C).
    Ne doit jamais faire échouer la génération : renvoie None en cas
    d'erreur, et la page masque alors simplement la carte Niño 3.4.
    """
    import urllib.request

    url = ("https://raw.githubusercontent.com/hausfath/climate-dashboard/"
           "main/data/nino34_daily.csv")

    def nombre(valeur):
        try:
            return round(float(valeur), 2)
        except (TypeError, ValueError):
            return None

    try:
        requete = urllib.request.Request(
            url, headers={"User-Agent": "unebio.com-climat (https://unebio.com)"}
        )
        with urllib.request.urlopen(requete, timeout=30) as reponse:
            texte = reponse.read().decode("utf-8")

        lignes = [
            l for l in csv.DictReader(texte.splitlines())
            if l.get("date") and nombre(l.get("nino34_anom")) is not None
        ]
        if not lignes:
            return None

        derniere = lignes[-1]
        jour = date.fromisoformat(derniere["date"])
        il_y_a_7_jours = nombre(lignes[-8]["nino34_anom"]) if len(lignes) >= 8 else None

        return {
            "date": jour.isoformat(),
            "sst": nombre(derniere.get("nino34")),
            "anomaly": nombre(derniere["nino34_anom"]),
            "roni": nombre(derniere.get("roni_anom")),
            "anomalyWeekAgo": il_y_a_7_jours,
        }
    except Exception as erreur:
        print(f"Niño 3.4 indisponible : {erreur}")
        return None


def avec_dernieres_valeurs(gaz_lus):
    """Complète les gaz manquants avec les dernières valeurs enregistrées."""
    import json
    from pathlib import Path

    cache = Path(__file__).resolve().parents[2] / "storage/app/climat_gaz_cache.json"
    try:
        connus = {g["id"]: g for g in json.loads(cache.read_text(encoding="utf-8"))}
    except (OSError, ValueError, KeyError, TypeError):
        connus = {}

    for g in gaz_lus:
        connus[g["id"]] = g
    resultat = [connus[i] for i in ("co2", "ch4", "n2o", "sf6") if i in connus]

    if resultat:
        try:
            temporaire = cache.with_suffix(".tmp")
            temporaire.write_text(json.dumps(resultat), encoding="utf-8")
            temporaire.replace(cache)
        except OSError as erreur:
            print(f"Cache des gaz non enregistré : {erreur}")
    return resultat


def lire_gaz_effet_de_serre():
    """Dernières mesures de CO2, CH4, N2O et SF6 (NOAA Global Monitoring Lab).

    - CO2 : moyenne quotidienne à Mauna Loa (ppm), fichier co2_daily_mlo.txt
      (colonnes : année, mois, jour, date décimale, moyenne, nb de jours,
      valeur d'il y a 1 an, valeur d'il y a 10 ans, ...).
    - CH4 / N2O / SF6 : moyenne mondiale mensuelle (fichiers *_mm_gl.txt ;
      colonnes : année, mois, date décimale, moyenne, incertitude, tendance,
      incertitude de la tendance).
    Chaque gaz est lu séparément : un échec n'affecte pas les autres, ni la
    génération des images. Les valeurs hors plage plausible sont rejetées.
    """
    import urllib.request

    racine = "https://gml.noaa.gov/webdata/ccgg/trends/"

    def telecharger(url):
        requete = urllib.request.Request(
            url, headers={"User-Agent": "unebio.com-climat (https://unebio.com)"}
        )
        with urllib.request.urlopen(requete, timeout=30) as reponse:
            return reponse.read().decode("utf-8")

    def colonnes(texte):
        for ligne in texte.splitlines():
            ligne = ligne.strip()
            if ligne and not ligne.startswith("#"):
                yield ligne.split()

    def nombre(valeur):
        try:
            return float(valeur)
        except (TypeError, ValueError):
            return None

    resultats = []

    # CO2 quotidien (Mauna Loa) : colonnes année, mois, jour, date décimale,
    # moyenne. La valeur d'il y a un an est cherchée dans le même fichier.
    try:
        lignes = []
        for c in colonnes(telecharger(racine + "co2/co2_daily_mlo.txt")):
            if len(c) < 5:
                continue
            valeur = nombre(c[4])
            if valeur is None or valeur <= 0:
                continue
            lignes.append((date(int(c[0]), int(c[1]), int(c[2])), valeur))

        jour, valeur = lignes[-1]
        if not 250 <= valeur <= 600:
            raise ValueError(f"valeur CO2 hors plage : {valeur}")

        par_date = dict(lignes)
        il_y_a_un_an = None
        for ecart in (0, 1, -1, 2, -2, 3, -3):
            try:
                cible = date(jour.year - 1, jour.month, jour.day) + timedelta(days=ecart)
            except ValueError:  # 29 février
                cible = date(jour.year - 1, jour.month, 28) + timedelta(days=ecart)
            if cible in par_date:
                il_y_a_un_an = par_date[cible]
                break

        resultats.append({
            "id": "co2",
            "value": round(valeur, 2),
            "unit": "ppm",
            "year": jour.year, "month": jour.month, "day": jour.day,
            "previousYear": round(il_y_a_un_an, 2) if il_y_a_un_an else None,
        })
    except Exception as erreur:
        print(f"CO2 indisponible : {erreur}")

    # CH4, N2O, SF6 : moyennes mondiales mensuelles
    mensuels = [
        ("ch4", "ch4/ch4_mm_gl.txt", "ppb", (1000, 3000)),
        ("n2o", "n2o/n2o_mm_gl.txt", "ppb", (250, 450)),
        ("sf6", "sf6/sf6_mm_gl.txt", "ppt", (3, 30)),
    ]
    for gaz, chemin, unite, (mini, maxi) in mensuels:
        try:
            lignes = [
                c for c in colonnes(telecharger(racine + chemin))
                if len(c) >= 4 and nombre(c[3]) is not None and nombre(c[3]) > 0
            ]
            d = lignes[-1]
            annee, mois, valeur = int(d[0]), int(d[1]), nombre(d[3])
            if not mini <= valeur <= maxi:
                raise ValueError(f"valeur {gaz} hors plage : {valeur}")
            precedent = next(
                (nombre(c[3]) for c in lignes
                 if int(c[0]) == annee - 1 and int(c[1]) == mois),
                None,
            )
            resultats.append({
                "id": gaz,
                "value": round(valeur, 2),
                "unit": unite,
                "year": annee, "month": mois, "day": None,
                "previousYear": round(precedent, 2) if precedent else None,
            })
        except Exception as erreur:
            print(f"{gaz.upper()} indisponible : {erreur}")

    return resultats


def lire_co2_annuel():
    """Variation annuelle du CO2 à Mauna Loa (NOAA GML), en ppm et en %.

    Lit co2_annmean_mlo.txt (colonnes : année, moyenne annuelle en ppm,
    incertitude). Pour chaque année :
      - change      = moyenne - moyenne de l'année précédente (ppm)
      - changePct   = change / moyenne de l'année précédente x 100
      - accelPct    = variation de la hausse (ppm) par rapport à la hausse
                      de l'année précédente, en %
    Ne doit jamais faire échouer la génération : renvoie None en cas
    d'erreur, et la page masque alors simplement la section.
    """
    import urllib.request

    url = "https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_annmean_mlo.txt"

    def nombre(valeur):
        try:
            return float(valeur)
        except (TypeError, ValueError):
            return None

    try:
        requete = urllib.request.Request(
            url, headers={"User-Agent": "unebio.com-climat (https://unebio.com)"}
        )
        with urllib.request.urlopen(requete, timeout=30) as reponse:
            texte = reponse.read().decode("utf-8")

        moyennes = {}
        for ligne in texte.splitlines():
            ligne = ligne.strip()
            if not ligne or ligne.startswith("#"):
                continue
            c = ligne.split()
            if len(c) < 2:
                continue
            annee, moyenne = nombre(c[0]), nombre(c[1])
            if annee is None or moyenne is None:
                continue
            if 1950 <= annee <= 2100 and 250 <= moyenne <= 600:
                moyennes[int(annee)] = moyenne

        annees = sorted(moyennes)
        if len(annees) < 3:
            return None

        serie = []
        for a in annees:
            entree = {"year": a, "mean": round(moyennes[a], 2),
                      "change": None, "changePct": None, "accelPct": None}
            precedent = moyennes.get(a - 1)
            if precedent:
                hausse = moyennes[a] - precedent
                entree["change"] = round(hausse, 2)
                entree["changePct"] = round(hausse / precedent * 100, 3)
                avant = moyennes.get(a - 2)
                if avant:
                    hausse_avant = precedent - avant
                    if hausse_avant > 0:
                        entree["accelPct"] = round(
                            (hausse - hausse_avant) / hausse_avant * 100, 1
                        )
            serie.append(entree)

        avec_hausse = [e for e in serie if e["changePct"] is not None]
        if not avec_hausse:
            return None

        def moyenne(valeurs):
            return round(sum(valeurs) / len(valeurs), 3)

        decennies = []
        for debut in sorted({e["year"] // 10 * 10 for e in avec_hausse}):
            groupe = [e for e in avec_hausse if e["year"] // 10 * 10 == debut]
            decennies.append({
                "start": groupe[0]["year"],
                "end": groupe[-1]["year"],
                "avgChange": moyenne([e["change"] for e in groupe]),
                "avgPct": moyenne([e["changePct"] for e in groupe]),
                "count": len(groupe),
            })

        dix_dernieres = avec_hausse[-10:]
        le_plus_fort = max(avec_hausse, key=lambda e: e["changePct"])
        le_plus_faible = min(avec_hausse, key=lambda e: e["changePct"])

        return {
            "series": serie,
            "decades": decennies,
            "latest": avec_hausse[-1],
            "avgPctLast10": moyenne([e["changePct"] for e in dix_dernieres]),
            "avgChangeLast10": moyenne([e["change"] for e in dix_dernieres]),
            "max": le_plus_fort,
            "min": le_plus_faible,
        }
    except Exception as erreur:
        print(f"Analyse annuelle du CO2 indisponible : {erreur}")
        return None


def lire_prix_petrole():
    """Prix au comptant quotidiens du Brent et du WTI (EIA, via FRED).

    Séries FRED : DCOILBRENTEU (Brent, Europe) et DCOILWTICO (WTI, Cushing),
    en dollars US par baril. Le CSV de FRED a une ligne d'en-tête et des
    valeurs manquantes notées « . » (jours fériés) : les deux sont ignorés.
    Ne doit jamais faire échouer la génération : renvoie None en cas
    d'erreur, et la page masque alors simplement la section.
    """
    import urllib.request

    series = {"brent": "DCOILBRENTEU", "wti": "DCOILWTICO"}
    resultat = {}

    for cle, identifiant in series.items():
        try:
            url = f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={identifiant}"
            requete = urllib.request.Request(
                url, headers={"User-Agent": "unebio.com-climat (https://unebio.com)"}
            )
            with urllib.request.urlopen(requete, timeout=30) as reponse:
                texte = reponse.read().decode("utf-8")

            points = []
            for ligne in csv.reader(texte.splitlines()):
                if len(ligne) < 2:
                    continue
                try:
                    jour = date.fromisoformat(ligne[0].strip())
                    valeur = float(ligne[1])
                except ValueError:
                    continue  # en-tête ou valeur manquante
                if -100 <= valeur <= 500:
                    points.append((jour, valeur))

            if len(points) < 30:
                raise ValueError("série trop courte")

            dernier_jour, derniere_valeur = points[-1]

            def valeur_le_ou_avant(limite):
                candidats = [v for j, v in points if j <= limite]
                return round(candidats[-1], 2) if candidats else None

            debut = dernier_jour - timedelta(days=730)
            resultat[cle] = {
                "series": [[j.isoformat(), round(v, 2)] for j, v in points if j >= debut],
                "latest": {"date": dernier_jour.isoformat(), "value": round(derniere_valeur, 2)},
                "previous": {"date": points[-2][0].isoformat(), "value": round(points[-2][1], 2)},
                "monthAgo": valeur_le_ou_avant(dernier_jour - timedelta(days=30)),
                "yearAgo": valeur_le_ou_avant(dernier_jour - timedelta(days=365)),
            }
        except Exception as erreur:
            print(f"Prix {cle.upper()} indisponible : {erreur}")

    return resultat or None


def lire_superficie_forestiere():
    """Superficie forestière annuelle (Banque mondiale, données de la FAO).

    Indicateurs : AG.LND.FRST.K2 (km2) et AG.LND.FRST.ZS (% du territoire).
    Les agrégats (régions, groupes de revenu) sont exclus ; le total
    mondial vient de l'entité « WLD ». Pour chaque pays : superficie la plus
    récente, variation sur 1 an (%), variation annuelle moyenne sur 10 ans (%)
    et variation depuis la première année (km2 et %).
    Ne doit jamais faire échouer la génération : renvoie None en cas
    d'erreur, et la page masque alors simplement la section.
    """
    import json as _json
    import urllib.request

    racine = "https://api.worldbank.org/v2/"

    def telecharger_json(url):
        requete = urllib.request.Request(
            url, headers={"User-Agent": "unebio.com-climat (https://unebio.com)"}
        )
        with urllib.request.urlopen(requete, timeout=60) as reponse:
            return _json.loads(reponse.read().decode("utf-8"))

    def toutes_les_pages(url_base):
        lignes, page = [], 1
        while True:
            contenu = telecharger_json(f"{url_base}&page={page}")
            if not isinstance(contenu, list) or len(contenu) < 2 or not contenu[1]:
                break
            lignes.extend(contenu[1])
            if page >= int(contenu[0].get("pages", 1)):
                break
            page += 1
        return lignes

    def lire_pays():
        # Noms en français si l'API les fournit, sinon en anglais.
        for langue in ("fr/", ""):
            try:
                lignes = toutes_les_pages(f"{racine}{langue}country?format=json&per_page=400")
                pays = {
                    l["id"]: l["name"]
                    for l in lignes
                    if l.get("id")
                    and (l.get("region") or {}).get("id") != "NA"
                    and (l.get("region") or {}).get("value") != "Aggregates"
                }
                if pays:
                    return pays
            except Exception as erreur:
                print(f"Liste des pays ({langue or 'en'}) indisponible : {erreur}")
        return {}

    def lire_indicateur(code):
        lignes = toutes_les_pages(
            f"{racine}country/all/indicator/{code}?format=json&per_page=20000&date=1990:2035"
        )
        par_code = {}
        for l in lignes:
            code_pays = l.get("countryiso3code") or ""
            try:
                valeur = float(l.get("value"))
                annee = int(l.get("date"))
            except (TypeError, ValueError):
                continue
            if code_pays:
                par_code.setdefault(code_pays, {})[annee] = valeur
        return par_code

    try:
        pays = lire_pays()
        km2 = lire_indicateur("AG.LND.FRST.K2")
        try:
            pourcent = lire_indicateur("AG.LND.FRST.ZS")
        except Exception as erreur:
            print(f"Part du territoire indisponible : {erreur}")
            pourcent = {}

        monde = km2.get("WLD")
        if not monde or not 3e7 <= monde[max(monde)] <= 5e7:
            raise ValueError("série mondiale absente ou hors plage")

        premiere_annee = min(monde)

        def pct_variation(nouveau, ancien):
            if ancien and ancien > 0:
                return round((nouveau - ancien) / ancien * 100, 3)
            return None

        def moyenne_annuelle_10_ans(serie, derniere):
            ancien = serie.get(derniere - 10)
            if ancien and ancien > 0 and serie[derniere] > 0:
                return round(((serie[derniere] / ancien) ** (1 / 10) - 1) * 100, 3)
            return None

        def derniere_valeur(serie):
            annee = max(serie)
            return annee, serie[annee]

        serie_monde = []
        for annee in sorted(monde):
            precedent = monde.get(annee - 1)
            serie_monde.append({
                "year": annee,
                "area": round(monde[annee]),
                "change": round(monde[annee] - precedent) if precedent else None,
                "changePct": pct_variation(monde[annee], precedent),
            })

        derniere_annee_monde = max(monde)
        part_monde = pourcent.get("WLD", {})
        premiere_valeur_monde = monde[premiere_annee]

        liste = []
        for code, nom in pays.items():
            serie = km2.get(code)
            if not serie:
                continue
            annee, aire = derniere_valeur(serie)
            premiere = serie.get(premiere_annee)
            part = pourcent.get(code, {})
            liste.append({
                "code": code,
                "name": nom,
                "area": round(aire),
                "year": annee,
                "share": round(part[max(part)], 2) if part else None,
                "areaFirst": round(premiere) if premiere is not None else None,
                "changeFirst": round(aire - premiere) if premiere is not None else None,
                "changeFirstPct": pct_variation(aire, premiere),
                "yoyPct": pct_variation(aire, serie.get(annee - 1)),
                "avg10Pct": moyenne_annuelle_10_ans(serie, annee),
            })

        if not liste:
            raise ValueError("aucun pays")

        liste.sort(key=lambda e: e["area"], reverse=True)

        return {
            "firstYear": premiere_annee,
            "year": derniere_annee_monde,
            "world": {
                "series": serie_monde,
                "share": round(part_monde[max(part_monde)], 2) if part_monde else None,
                "changeFirst": round(monde[derniere_annee_monde] - premiere_valeur_monde),
                "changeFirstPct": pct_variation(monde[derniere_annee_monde], premiere_valeur_monde),
                "avg10Pct": moyenne_annuelle_10_ans(monde, derniere_annee_monde),
            },
            "countries": liste,
        }
    except Exception as erreur:
        print(f"Superficie forestière indisponible : {erreur}")
        return None


def moyenne_annee_en_cours(releves, derniere_date):
    """Moyenne des anomalies quotidiennes (1850-1900) de l'année en cours.

    `releves` : liste de (date, anomalie). La moyenne couvre du premier
    relevé de l'année de `derniere_date` jusqu'à `derniere_date` incluse.
    Ajoute aussi la moyenne de l'année précédente si elle est complète
    (au moins 360 jours), pour servir de repère.
    """
    annee = derniere_date.year
    cette_annee = [(d, t) for d, t in releves if d.year == annee and d <= derniere_date]
    if not cette_annee:
        return None

    resultat = {
        "year": annee,
        "mean": round(sum(t for _, t in cette_annee) / len(cette_annee), 3),
        "days": len(cette_annee),
        "from": min(d for d, _ in cette_annee).isoformat(),
        "to": derniere_date.isoformat(),
        "previousYear": None,
    }

    precedente = [t for d, t in releves if d.year == annee - 1]
    if len(precedente) >= 360:
        resultat["previousYear"] = {
            "year": annee - 1,
            "mean": round(sum(precedente) / len(precedente), 3),
            "days": len(precedente),
        }

    return resultat


def lire_niveau_mer():
    """Niveau moyen des océans par altimétrie satellite (NOAA STAR / LSA).

    Fichier CSV : année décimale puis une colonne par mission (TOPEX/Poseidon,
    Jason-1, -2, -3, Sentinel-6MF), en millimètres, signal saisonnier retiré.
    Quand plusieurs missions se recoupent à la même date, on prend la moyenne.
    Les niveaux sont exprimés par rapport à la moyenne de 1993.
    Ne doit jamais faire échouer la génération : renvoie None en cas d'erreur.
    """
    import urllib.request

    url = ("https://www.star.nesdis.noaa.gov/sod/lsa/SeaLevelRise/slr/"
           "slr_sla_gbl_free_ref_90.csv")

    def pente(pts):
        n = len(pts)
        mt = sum(t for t, _ in pts) / n
        mv = sum(v for _, v in pts) / n
        denominateur = sum((t - mt) ** 2 for t, _ in pts)
        if not denominateur:
            return None
        return sum((t - mt) * (v - mv) for t, v in pts) / denominateur

    try:
        requete = urllib.request.Request(
            url, headers={"User-Agent": "unebio.com-climat (https://unebio.com)"}
        )
        with urllib.request.urlopen(requete, timeout=60) as reponse:
            texte = reponse.read().decode("utf-8", errors="replace")

        points = []
        for ligne in texte.splitlines():
            ligne = ligne.strip()
            if not ligne or ligne.startswith("#"):
                continue
            colonnes = ligne.split(",")
            try:
                t = float(colonnes[0])
            except ValueError:
                continue  # ligne d'en-tête
            valeurs = []
            for v in colonnes[1:6]:
                try:
                    valeurs.append(float(v))
                except ValueError:
                    pass
            if not valeurs:
                continue
            mm = sum(valeurs) / len(valeurs)
            if 1990 <= t <= 2100 and -200 <= mm <= 500:
                points.append((t, mm))

        if len(points) < 100:
            raise ValueError("série trop courte")
        points.sort()

        reference = [v for t, v in points if 1993 <= t < 1994] or [v for _, v in points[:30]]
        base = sum(reference) / len(reference)
        derniere_t = points[-1][0]

        # moyennes annuelles
        par_annee = {}
        for t, v in points:
            par_annee.setdefault(int(t), []).append(v)
        annuel, precedent = [], None
        for a in sorted(par_annee):
            if len(par_annee[a]) < 10:
                continue
            niveau = sum(par_annee[a]) / len(par_annee[a]) - base
            annuel.append({
                "year": a,
                "level": round(niveau, 1),
                "change": round(niveau - precedent, 1) if precedent is not None else None,
                "partial": a == int(derniere_t) and derniere_t < a + 0.9,
            })
            precedent = niveau

        # moyennes mensuelles (pour le graphique)
        par_mois = {}
        for t, v in points:
            par_mois.setdefault((int(t), int((t - int(t)) * 12)), []).append(v)
        mensuel = [
            [round(a + (m + 0.5) / 12, 3), round(sum(vs) / len(vs) - base, 1)]
            for (a, m), vs in sorted(par_mois.items())
        ]

        derniers = [v for t, v in points if t >= derniere_t - 0.25]
        return {
            "baselineYear": 1993,
            "firstYear": annuel[0]["year"],
            "latest": {
                "level": round(sum(derniers) / len(derniers) - base, 1),
                "endYear": int(derniere_t),
                "endMonth": int((derniere_t - int(derniere_t)) * 12) + 1,
                "months": 3,
            },
            "trendAll": round(pente(points), 2),
            "trendLast10": round(pente([p for p in points if p[0] >= derniere_t - 10]), 2),
            "annual": annuel,
            "monthly": mensuel,
        }
    except Exception as erreur:
        print(f"Niveau de la mer indisponible : {erreur}")
        return None


def lire_banquise():
    """Étendue quotidienne de la banquise, Arctique et Antarctique (NSIDC).

    Fichiers : NSIDC Sea Ice Index v4 (G02135), étendue en millions de km2
    avec 3 décimales, convertie ici en km2 (arrondie au millier).
    Pour chaque pôle : dernière valeur, écart avec la moyenne 1991-2020
    (calculée sur les données), valeur il y a un an, rang parmi les années
    pour la même date, courbes de l'année en cours, de l'année précédente et
    de la moyenne, et minimum/maximum annuels des 15 dernières années.
    Ne doit jamais faire échouer la génération : renvoie None en cas d'erreur.
    """
    import urllib.request

    racine = "https://noaadata.apps.nsidc.org/NOAA/G02135/"
    poles = [
        ("arctic", "north/daily/data/N_seaice_extent_daily_v4.0.csv", (3e6, 17e6)),
        ("antarctic", "south/daily/data/S_seaice_extent_daily_v4.0.csv", (1e6, 20e6)),
    ]

    def indice(jour):
        # position dans une année bissextile de référence : aligne les années
        return date(2000, jour.month, jour.day).timetuple().tm_yday

    resultat = {}
    for cle, chemin, (mini, maxi) in poles:
        try:
            requete = urllib.request.Request(
                racine + chemin,
                headers={"User-Agent": "unebio.com-climat (https://unebio.com)"},
            )
            with urllib.request.urlopen(requete, timeout=60) as reponse:
                texte = reponse.read().decode("utf-8", errors="replace")

            donnees = {}
            for c in csv.reader(texte.splitlines()):
                if len(c) < 4:
                    continue
                try:
                    jour = date(int(c[0]), int(c[1]), int(c[2]))
                    etendue = float(c[3])
                except ValueError:
                    continue  # en-tête et ligne des unités
                km2 = int(round(etendue * 1000)) * 1000
                if mini <= km2 <= maxi:
                    donnees[jour] = km2

            if len(donnees) < 1000:
                raise ValueError("série trop courte")

            derniere = max(donnees)
            annee = derniere.year
            par_indice = {}
            for j, v in donnees.items():
                par_indice.setdefault(indice(j), {})[j.year] = v

            valeurs_du_jour = par_indice[indice(derniere)]
            courant = donnees[derniere]
            autres = {a: v for a, v in valeurs_du_jour.items() if a != annee}
            reference = [v for a, v in valeurs_du_jour.items() if 1991 <= a <= 2020]
            moyenne = round(sum(reference) / len(reference) / 1000) * 1000 if len(reference) >= 25 else None
            il_y_a_un_an = valeurs_du_jour.get(annee - 1)

            def courbe(a):
                return [par_indice.get(i, {}).get(a) for i in range(1, 367)]

            courbe_moyenne = []
            for i in range(1, 367):
                vs = [v for a, v in par_indice.get(i, {}).items() if 1991 <= a <= 2020]
                courbe_moyenne.append(round(sum(vs) / len(vs) / 1000) * 1000 if len(vs) >= 25 else None)

            annuel = []
            for a in range(annee - 15, annee + 1):
                vs = [(j, v) for j, v in donnees.items() if j.year == a]
                if len(vs) < 300 and a != annee:
                    continue
                if not vs:
                    continue
                petit = min(vs, key=lambda x: x[1])
                grand = max(vs, key=lambda x: x[1])
                annuel.append({
                    "year": a,
                    "min": petit[1], "minDate": petit[0].isoformat(),
                    "max": grand[1], "maxDate": grand[0].isoformat(),
                    "partial": a == annee and derniere < date(a, 12, 25),
                })

            resultat[cle] = {
                "latest": {
                    "date": derniere.isoformat(),
                    "value": courant,
                    "average": moyenne,
                    "diff": courant - moyenne if moyenne else None,
                    "diffPct": round((courant - moyenne) / moyenne * 100, 1) if moyenne else None,
                    "yearAgo": il_y_a_un_an,
                    "rank": 1 + sum(1 for v in autres.values() if v < courant),
                    "rankOf": len(autres) + 1,
                },
                "chart": {
                    "year": annee,
                    "current": courbe(annee),
                    "previous": courbe(annee - 1),
                    "average": courbe_moyenne,
                },
                "annual": annuel,
            }
        except Exception as erreur:
            print(f"Banquise ({cle}) indisponible : {erreur}")

    return resultat or None


def lire_plume_enso():
    """Observations et prévisions de l'indice ONI (Niño 3.4), CSV du Climate Dashboard.

    Colonnes utilisées : target_month, observed_c, multimodel_median_c et les
    percentiles p05, p25, p75, p95. Ne doit jamais faire échouer la
    génération : renvoie None en cas d'erreur, et la page masque le graphique.
    """
    import urllib.request

    url = "https://dashboard.theclimatebrink.com/assets/data/enso_plume_oni.csv"

    def nombre(valeur):
        try:
            return round(float(valeur), 2)
        except (TypeError, ValueError):
            return None

    try:
        requete = urllib.request.Request(
            url, headers={"User-Agent": "unebio.com-climat (https://unebio.com)"}
        )
        with urllib.request.urlopen(requete, timeout=30) as reponse:
            texte = reponse.read().decode("utf-8")

        position = texte.find("this file: ")
        date_fichier = texte[position + 11:position + 21] if position >= 0 else None

        lignes = [l for l in texte.splitlines() if l.strip() and not l.startswith("#")]
        resultat = []
        for l in csv.DictReader(lignes):
            mois = (l.get("target_month") or "").strip()
            if len(mois) != 7 or mois[4] != "-":
                continue
            ligne = {
                "month": mois,
                "observed": nombre(l.get("observed_c")),
                "median": nombre(l.get("multimodel_median_c")),
                "p05": nombre(l.get("p05")),
                "p25": nombre(l.get("p25")),
                "p75": nombre(l.get("p75")),
                "p95": nombre(l.get("p95")),
            }
            if any(v is not None for k, v in ligne.items() if k != "month"):
                resultat.append(ligne)

        if len(resultat) < 2:
            return None
        return {"fileDate": date_fichier, "rows": resultat}
    except Exception as erreur:
        print(f"Prévisions ENSO indisponibles : {erreur}")
        return None


def lire_desequilibre_energetique():
    """Déséquilibre énergétique de la Terre (NASA CERES EBAF-TOA Ed4.2.1).

    Lit data/ceres_ebaf_global.csv du dépôt tsjuri/earthindicators : moyennes
    mondiales mensuelles (colonnes month, solar, asr, olr, net, en W/m2) ;
    net = rayonnement solaire absorbé - rayonnement infrarouge sortant.
    Calcule ici la moyenne glissante sur 12 mois et les moyennes par période.
    Ne doit jamais faire échouer la génération : renvoie None en cas d'erreur.
    """
    import urllib.request

    url = ("https://raw.githubusercontent.com/tsjuri/earthindicators/"
           "main/data/ceres_ebaf_global.csv")

    def numero(mois):
        return int(mois[:4]) * 12 + int(mois[5:7])

    try:
        requete = urllib.request.Request(
            url, headers={"User-Agent": "unebio.com-climat (https://unebio.com)"}
        )
        with urllib.request.urlopen(requete, timeout=30) as reponse:
            texte = reponse.read().decode("utf-8")

        lignes = []
        for l in csv.DictReader(texte.splitlines()):
            try:
                mois = l["month"].strip()
                valeur = float(l["net"])
            except (KeyError, ValueError):
                continue
            if len(mois) == 7 and mois[4] == "-" and -20 < valeur < 20:
                lignes.append((mois, valeur))
        lignes.sort()

        if len(lignes) < 250:
            raise ValueError("série trop courte")

        resultat = []
        for i, (mois, valeur) in enumerate(lignes):
            net12 = None
            if i >= 11 and numero(mois) - numero(lignes[i - 11][0]) == 11:
                net12 = round(sum(v for _, v in lignes[i - 11:i + 1]) / 12, 3)
            resultat.append({"month": mois, "net": round(valeur, 3), "net12": net12})

        def moyenne(debut, fin):
            valeurs = [v for m, v in lignes if debut <= m <= fin]
            return round(sum(valeurs) / len(valeurs), 2), len(valeurs)

        derniere = lignes[-1][0]
        periodes = [("2000-2009", "2000-01", "2009-12"),
                    ("2010-2019", "2010-01", "2019-12"),
                    (f"2020 à {derniere}", "2020-01", derniere)]
        decennies = []
        for libelle, debut, fin in periodes:
            moy, nombre = moyenne(debut, fin)
            decennies.append({"label": libelle, "mean": moy, "months": nombre})

        return {
            "first": lignes[0][0],
            "last": derniere,
            "latest12": resultat[-1]["net12"],
            "previous12": resultat[-13]["net12"],
            "decades": decennies,
            "rows": resultat,
        }
    except Exception as erreur:
        print(f"Déséquilibre énergétique indisponible : {erreur}")
        return None


CLES_EXTERNES = ["nino34", "greenhouseGases", "co2Annual", "oilPrices", "forestArea",
                 "seaLevel", "seaIce", "nino34Plume", "energyImbalance"]


def chemin_cache():
    return os.path.join(dossier_images, "climat_cache.json")


def charger_cache():
    """Dernières valeurs valides des sources externes. Au premier lancement,
    on part de climat_data.json s'il existe."""
    try:
        with open(chemin_cache(), "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        pass

    cache = {}
    try:
        with open(os.path.join(dossier_images, "climat_data.json"), "r", encoding="utf-8") as f:
            ancien = json.load(f)
        for cle in CLES_EXTERNES:
            if ancien.get(cle):
                cache[cle] = {"savedAt": ancien.get("generatedAt"), "value": ancien[cle]}
    except Exception:
        pass
    return cache


def sauver_cache(cache):
    chemin = chemin_cache()
    temporaire = chemin + ".tmp"
    with open(temporaire, "w", encoding="utf-8") as f:
        json.dump(cache, f, ensure_ascii=False)
    os.replace(temporaire, chemin)


def avec_cache(cle, valeur, cache, obsoletes):
    """Valeur valide : on la mémorise. Sinon on reprend la dernière valeur valide."""
    if valeur:
        cache[cle] = {
            "savedAt": datetime.now().astimezone().isoformat(timespec="seconds"),
            "value": valeur,
        }
        return valeur

    ancien = cache.get(cle)
    if ancien and ancien.get("value"):
        obsoletes[cle] = ancien.get("savedAt")
        print(f"{cle} : téléchargement échoué, valeur du {ancien.get('savedAt')} conservée.")
        return ancien["value"]

    print(f"{cle} : indisponible et aucune valeur sauvegardée.")
    return valeur


def completer_gaz(nouveau, cache, obsoletes):
    """Si un seul gaz manque (CO2, CH4, N2O ou SF6), on reprend sa dernière valeur."""
    if not nouveau:
        return nouveau
    ancien = (cache.get("greenhouseGases") or {}).get("value") or []
    presents = {g["id"] for g in nouveau}
    manquants = [g for g in ancien if g["id"] not in presents]
    if manquants:
        obsoletes["greenhouseGases"] = "partiel : " + ", ".join(g["id"] for g in manquants)
        print("Gaz repris de la sauvegarde : " + ", ".join(g["id"] for g in manquants))
    ordre = ["co2", "ch4", "n2o", "sf6"]
    return sorted(nouveau + manquants, key=lambda g: ordre.index(g["id"]) if g["id"] in ordre else 99)


def exporter_donnees_json():

    chemin_json = os.path.join(
        dossier_images,
        "climat_data.json"
    )

    if not donnees:
        print("Aucune donnée disponible pour l'export JSON.")
        return

    mois_francais = [
        "janvier", "février", "mars", "avril", "mai", "juin",
        "juillet", "août", "septembre", "octobre", "novembre", "décembre"
    ]

    def date_fr(d):
        return f"{d.day} {mois_francais[d.month - 1]} {d.year}"

    def mois_fr(annee, mois):
        return f"{mois_francais[mois - 1]} {annee}"

    def liste(items):
        return ", ".join(items)

    # --------------------------------------------------------------
    # DERNIÈRE JOURNÉE DISPONIBLE
    # --------------------------------------------------------------

    dernier_enregistrement = max(enregistrements, key=lambda e: e["date"])
    derniere_date = dernier_enregistrement["date"]

    last_record = {
        "date": derniere_date.isoformat(),
        "dateLabel": date_fr(derniere_date),
        "anomaly9120": round(dernier_enregistrement["ano_91_20"], 3),
        "dailyOffset": round(dernier_enregistrement["offset"], 4),
        "anomaly18501900": round(dernier_enregistrement["ano_1850_1900"], 3),
        "status": dernier_enregistrement["status"],
    }

    # --------------------------------------------------------------
    # MOYENNES MOBILES : 30, 60, 90, 180 jours, 1, 2 et 3 ans
    # --------------------------------------------------------------

    periodes = [
        (30, "30 jours"),
        (60, "60 jours"),
        (90, "90 jours"),
        (180, "180 jours"),
        (365, "365 jours (1 an)"),
        (730, "730 jours (2 ans)"),
        (1095, "1095 jours (3 ans)"),
    ]

    moving_averages = []

    for nombre_jours, libelle in periodes:
        if len(temperatures) >= nombre_jours:
            moyenne = sum(temperatures[-nombre_jours:]) / nombre_jours
            moving_averages.append({
                "days": nombre_jours,
                "label": libelle,
                "anomaly18501900": round(moyenne, 3),
            })

    # --------------------------------------------------------------
    # MOYENNES SUR 4 À 10 ANS (365 jours par année, comme les
    # moyennes mobiles ci-dessus)
    # --------------------------------------------------------------

    multi_year_averages = []

    for nombre_annees in range(4, 11):
        nombre_jours = 365 * nombre_annees
        if len(temperatures) >= nombre_jours:
            moyenne = sum(temperatures[-nombre_jours:]) / nombre_jours
            multi_year_averages.append({
                "years": nombre_annees,
                "days": nombre_jours,
                "anomaly18501900": round(moyenne, 3),
            })

    # --------------------------------------------------------------
    # MOYENNES PAR ANNÉE CIVILE (toutes les années présentes)
    # --------------------------------------------------------------

    annees_disponibles = sorted({d.year for d, _ in donnees})
    annee_courante = derniere_date.year

    yearly_averages = []

    for annee in annees_disponibles:
        moyenne = moyenne_annee(annee)
        if moyenne is None:
            continue
        nombre_jours_annee = sum(1 for d, _ in donnees if d.year == annee)
        yearly_averages.append({
            "year": annee,
            "anomaly18501900": round(moyenne, 3),
            "days": nombre_jours_annee,
            "isPartialYear": annee == annee_courante,
        })

    # --------------------------------------------------------------
    # MOYENNES MENSUELLES (climatologie complète depuis le début des
    # données disponibles, sert au calendrier "mensuel")
    # --------------------------------------------------------------

    groupes_mensuels = {}

    for date_obj, temperature in donnees:
        cle = (date_obj.year, date_obj.month)
        groupes_mensuels.setdefault(cle, []).append(temperature)

    monthly = []

    for (annee, mois), valeurs in sorted(groupes_mensuels.items()):
        monthly.append({
            "year": annee,
            "month": mois,
            "label": mois_fr(annee, mois),
            "anomaly18501900": round(sum(valeurs) / len(valeurs), 3),
            "days": len(valeurs),
        })

    # Les descriptions ci-dessous ont besoin de l'historique complet
    # (depuis 2022/2025) ; mais le JSON envoyé au navigateur à chaque
    # chargement de page se limite aux 20 dernières années, pour rester
    # léger — l'historique complet reste accessible via le CSV
    # téléchargeable.
    monthly_dashboard = monthly[-240:]

    # --------------------------------------------------------------
    # ANOMALIES QUOTIDIENNES RÉCENTES (calendrier "quotidien", environ
    # les 14 derniers mois pour rester léger à charger)
    # --------------------------------------------------------------

    donnees_triees = sorted(donnees, key=lambda x: x[0])

    daily_recent = [
        {"date": d.isoformat(), "anomaly18501900": round(t, 3)}
        for d, t in donnees_triees[-425:]
    ]

    # --------------------------------------------------------------
    # RECORDS (même logique que creer_image_records_climatiques)
    # --------------------------------------------------------------

    annee_fin_records = derniere_date.year
    annee_debut_records = annee_fin_records - 4

    groupes_5_ans = {}

    for date_obj, temperature in donnees:
        if annee_debut_records <= date_obj.year <= annee_fin_records:
            cle = (date_obj.year, date_obj.month)
            groupes_5_ans.setdefault(cle, []).append(temperature)

    mois_classes = sorted(
        (
            (sum(v) / len(v), annee, mois, len(v))
            for (annee, mois), v in groupes_5_ans.items()
        ),
        key=lambda x: x[0],
        reverse=True,
    )

    hottest_months = [
        {
            "rank": i + 1,
            "year": annee,
            "month": mois,
            "label": mois_fr(annee, mois),
            "anomaly18501900": round(moyenne, 3),
            "days": nb_jours,
        }
        for i, (moyenne, annee, mois, nb_jours) in enumerate(mois_classes[:3])
    ]

    jours_classes = sorted(donnees, key=lambda x: x[1], reverse=True)[:5]

    hottest_days = [
        {
            "rank": i + 1,
            "date": d.isoformat(),
            "dateLabel": date_fr(d),
            "anomaly18501900": round(t, 3),
        }
        for i, (d, t) in enumerate(jours_classes)
    ]

    date_limite = derniere_date - timedelta(days=365)
    donnees_derniere_annee = [
        (d, t) for d, t in donnees if date_limite <= d <= derniere_date
    ]

    coldest_day_last_365 = None

    if donnees_derniere_annee:
        d_min, t_min = min(donnees_derniere_annee, key=lambda x: x[1])
        coldest_day_last_365 = {
            "date": d_min.isoformat(),
            "dateLabel": date_fr(d_min),
            "anomaly18501900": round(t_min, 3),
        }

    records = {
        "hottestMonthsLast5Years": hottest_months,
        "hottestDaysAllTime": hottest_days,
        "coldestDayLast365Days": coldest_day_last_365,
    }

    # --------------------------------------------------------------
    # TABLEAUX : 25 journées les plus chaudes (depuis le début des
    # données) et 25 dernières moyennes mensuelles (la plus récente
    # en premier)
    # --------------------------------------------------------------

    hottest_days_25 = [
        {
            "rank": i + 1,
            "date": d.isoformat(),
            "dateLabel": date_fr(d),
            "anomaly18501900": round(t, 3),
        }
        for i, (d, t) in enumerate(
            sorted(donnees, key=lambda x: x[1], reverse=True)[:25]
        )
    ]

    recent_monthly_25 = list(reversed(monthly[-25:]))

    # --------------------------------------------------------------
    # MÉTHODOLOGIE : constantes de la formule + exemple concret pour
    # la dernière journée disponible
    # --------------------------------------------------------------

    jour_annee = derniere_date.timetuple().tm_yday
    if derniere_date.month > 2:
        jour_annee -= 1

    methodology = {
        "originalBaseline": "1991-2020",
        "displayedBaseline": "1850-1900",
        "offsetAnnualMean": 0.88,
        "offsetSinAmplitude": 0.05,
        "offsetCosAmplitude": 0.07,
        "formula": (
            "offset = 0.88 + 0.05 * sin(2π(n-0.5)/365) "
            "+ 0.07 * cos(2π(n-0.5)/365)"
        ),
        "example": {
            "date": derniere_date.isoformat(),
            "dateLabel": date_fr(derniere_date),
            "dayOfYear": jour_annee,
            "anomaly9120": round(dernier_enregistrement["ano_91_20"], 3),
            "offset": round(dernier_enregistrement["offset"], 4),
            "anomaly18501900": round(dernier_enregistrement["ano_1850_1900"], 3),
        },
    }

    # --------------------------------------------------------------
    # DESCRIPTIONS DÉTAILLÉES DE CHAQUE IMAGE (texte, avec les
    # chiffres réels de cette compilation)
    # --------------------------------------------------------------

    desc_moyennes = (
        f"Dernière journée disponible ({last_record['dateLabel']}) : "
        f"{last_record['anomaly18501900']:+.3f} °C par rapport à la "
        f"moyenne préindustrielle (1850-1900). Moyennes mobiles : " +
        liste([
            f"{m['label']} : {m['anomaly18501900']:+.3f} °C"
            for m in moving_averages
        ]) +
        ". Moyennes par année civile : " +
        liste([
            f"{y['year']}{' (en cours)' if y['isPartialYear'] else ''} : "
            f"{y['anomaly18501900']:+.3f} °C"
            for y in yearly_averages[-4:]
        ]) + "."
    )

    monthly_2025 = [m for m in monthly if (m["year"], m["month"]) >= (2025, 1)]
    desc_moyennes_mensuelles = (
        "Moyennes mensuelles depuis janvier 2025, par rapport à la "
        "moyenne préindustrielle 1850-1900 : " +
        liste([
            f"{m['label']} : {m['anomaly18501900']:+.3f} °C"
            for m in monthly_2025
        ]) + "."
    )

    desc_anomalies_quotidiennes = (
        f"Évolution quotidienne de l'anomalie de température mondiale, "
        f"du {date_fr(donnees_triees[0][0])} au {last_record['dateLabel']}, "
        f"par rapport à la moyenne préindustrielle 1850-1900. Une ligne "
        f"de référence à +1,5 °C marque le seuil de l'Accord de Paris. "
        f"Dernière valeur : {last_record['anomaly18501900']:+.3f} °C."
    )

    desc_comparaison = (
        "Comparaison des moyennes mobiles de l'anomalie de température "
        "(par rapport à 1850-1900) : " +
        liste([
            f"{m['label']} : {m['anomaly18501900']:+.3f} °C"
            for m in moving_averages
        ]) + "."
    )

    quinze_derniers = sorted(donnees, key=lambda x: x[0], reverse=True)[:15]
    desc_15_jours = (
        "Anomalies des 15 dernières journées, par rapport à 1850-1900 : " +
        liste([
            f"{date_fr(d)} : {t:+.3f} °C" for d, t in quinze_derniers
        ]) + "."
    )

    desc_records = (
        "Mois les plus chauds des 5 dernières années : " +
        liste([
            f"{m['rank']}e : {m['label']} ({m['anomaly18501900']:+.3f} °C)"
            for m in hottest_months
        ]) +
        ". Journées les plus chaudes depuis le début des données : " +
        liste([
            f"{d['rank']}e : {d['dateLabel']} ({d['anomaly18501900']:+.3f} °C)"
            for d in hottest_days
        ]) +
        (
            f". Journée la plus froide des 365 derniers jours : "
            f"{coldest_day_last_365['dateLabel']} "
            f"({coldest_day_last_365['anomaly18501900']:+.3f} °C)."
            if coldest_day_last_365 else "."
        )
    )

    monthly_2022 = [m for m in monthly if (m["year"], m["month"]) >= (2022, 1)]
    desc_evolution_mensuelle = (
        "Évolution mensuelle de l'anomalie depuis janvier 2022, par "
        "rapport à 1850-1900 : " +
        liste([
            f"{m['label']} : {m['anomaly18501900']:+.3f} °C"
            for m in monthly_2022
        ]) + "."
    )

    image_descriptions = {
        "averages": desc_moyennes,
        "monthlyAverages": desc_moyennes_mensuelles,
        "dailyAnomalies": desc_anomalies_quotidiennes,
        "movingAveragesComparison": desc_comparaison,
        "last15Days": desc_15_jours,
        "records": desc_records,
        "monthlyEvolution": desc_evolution_mensuelle,
    }

    # --------------------------------------------------------------
    # ÉCRITURE DU FICHIER
    # --------------------------------------------------------------

    nino34 = lire_nino34()
    if nino34:
        nino34["dateLabel"] = date_fr(date.fromisoformat(nino34["date"]))

    gaz_effet_de_serre = avec_dernieres_valeurs(lire_gaz_effet_de_serre())
    for g in gaz_effet_de_serre:
        if g["day"]:
            g["periodLabel"] = date_fr(date(g["year"], g["month"], g["day"]))
        else:
            g["periodLabel"] = mois_fr(g["year"], g["month"])

    co2_annuel = lire_co2_annuel()

    prix_petrole = lire_prix_petrole()

    superficie_forestiere = lire_superficie_forestiere()

    moyenne_annuelle = moyenne_annee_en_cours(donnees, derniere_date)
    if moyenne_annuelle:
        moyenne_annuelle["fromLabel"] = date_fr(date.fromisoformat(moyenne_annuelle["from"]))
        moyenne_annuelle["toLabel"] = date_fr(date.fromisoformat(moyenne_annuelle["to"]))

    niveau_mer = lire_niveau_mer()
    banquise = lire_banquise()

    # --- Dernières valeurs valides des sources externes ---
    cache = charger_cache()
    obsoletes = {}
    gaz_effet_de_serre = completer_gaz(gaz_effet_de_serre, cache, obsoletes)
    nino34 = avec_cache("nino34", nino34, cache, obsoletes)
    gaz_effet_de_serre = avec_cache("greenhouseGases", gaz_effet_de_serre, cache, obsoletes)
    co2_annuel = avec_cache("co2Annual", co2_annuel, cache, obsoletes)
    prix_petrole = avec_cache("oilPrices", prix_petrole, cache, obsoletes)
    superficie_forestiere = avec_cache("forestArea", superficie_forestiere, cache, obsoletes)
    niveau_mer = avec_cache("seaLevel", niveau_mer, cache, obsoletes)
    banquise = avec_cache("seaIce", banquise, cache, obsoletes)
    plume_enso = avec_cache("nino34Plume", lire_plume_enso(), cache, obsoletes)
    desequilibre = avec_cache("energyImbalance", lire_desequilibre_energetique(), cache, obsoletes)
    try:
        sauver_cache(cache)
    except Exception as erreur:
        print(f"Sauvegarde des données externes impossible : {erreur}")

    donnees_json = {
        "generatedAt": datetime.now().astimezone().isoformat(timespec="seconds"),
        "staleSources": obsoletes,
        "source": {
            "url": URL_ERA5,
            "provider": "ERA5 / Copernicus Climate Pulse",
            "originalBaseline": "1991-2020",
            "displayedBaseline": "1850-1900",
        },
        "lastRecord": last_record,
        "yearToDate": moyenne_annuelle,
        "nino34": nino34,
        "nino34Plume": plume_enso,
        "energyImbalance": desequilibre,
        "greenhouseGases": gaz_effet_de_serre,
        "co2Annual": co2_annuel,
        "oilPrices": prix_petrole,
        "forestArea": superficie_forestiere,
        "seaLevel": niveau_mer,
        "seaIce": banquise,
        "movingAverages": moving_averages,
        "multiYearAverages": multi_year_averages,
        "hottestDays25": hottest_days_25,
        "recentMonthlyAverages": recent_monthly_25,
        "yearlyAverages": yearly_averages,
        "monthly": monthly_dashboard,
        "dailyRecent": daily_recent,
        "records": records,
        "methodology": methodology,
        "imageDescriptions": image_descriptions,
        "dataRange": {
            "first": donnees_triees[0][0].isoformat(),
            "last": donnees_triees[-1][0].isoformat(),
            "totalDays": len(donnees_triees),
        },
    }

    with open(chemin_json, "w", encoding="utf-8") as f:
        json.dump(donnees_json, f, ensure_ascii=False, indent=2)

    print()
    print(f"Fichier de données du tableau de bord créé : {chemin_json}")


# ============================================================
# LANCEMENT DE LA CRÉATION DES IMAGES
# ============================================================

creer_image_moyennes()

creer_image_moyennes_mensuelles()

creer_image_anomalies_quotidiennes()

creer_image_comparaison_moyennes()
creer_image_15_derniers_jours()

creer_image_records_climatiques()
creer_image_evolution_mensuelle_2022()

exporter_donnees_json()
