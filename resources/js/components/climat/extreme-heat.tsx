// « ## » : titre, « - » : puce, « | » : ligne de tableau (la première est l'en-tête).
const TEXTE = `
Relevés de stations de température maximale supérieurs à 48 °C. Les listes ne sont pas exhaustives et ne sont pas des records officiels. Source indiquée : Organisation météorologique mondiale (OMM). Le classement des 10 températures les plus élevées ne couvre que 2021 à 2025.
## 2026 : 30 relevés (année en cours)
|Station|Pays|Température
|Omidieh|Iran|52,7 °C
|Kuwait City|Koweït|52,0 °C
|Yenbo|Arabie saoudite|51,0 °C
|Touggourt|Algérie|50,6 °C
|Andamooka|Australie|50,0 °C
|Port Augusta|Australie|50,0 °C
|Marree|Australie|49,8 °C
|Turpan Dongkan|Chine|49,8 °C
|Tarcoola|Australie|49,7 °C
|Uchkuduk|Ouzbékistan|49,7 °C
|Renmark|Australie|49,6 °C
|Woomera|Australie|49,6 °C
|Ceduna|Australie|49,5 °C
|Beja|Tunisie|49,2 °C
|Skikda|Algérie|49,1 °C
|Turpan|Chine|49,1 °C
|Walpeup|Australie|48,9 °C
|White Cliffs|Australie|48,9 °C
|Buzaubaj|Ouzbékistan|48,7 °C
|Tibooburra|Australie|48,7 °C
|Zaghouan|Tunisie|48,7 °C
|Mildura|Australie|48,6 °C
|Annaba|Algérie|48,6 °C
|Kerki|Turkménistan|48,6 °C
|Shardara|Kazakhstan|48,5 °C
|Hay|Australie|48,4 °C
|Loxton|Australie|48,2 °C
|Leigh Creek|Australie|48,2 °C
|Tizi Ouzou|Algérie|48,1 °C
|Longerenong|Australie|48,1 °C
## 2021 : 22 relevés
|Lieu|Pays / région|Température
|Swiehan|Émirats arabes unis|51,8 °C
|Joba|Oman|51,6 °C
|Dammam|Arabie saoudite|51,0 °C
|Kairouan|Tunisie|50,3 °C
|Adrar|Algérie|49,9 °C
|Lytton|Canada|49,6 °C
|Sidi Slimane|Maroc|49,6 °C
|El Golea|Algérie|49,1 °C
|Cizre|Turquie|49,1 °C
|Jendouba|Tunisie|49,0 °C
|Wikieup|États-Unis (Arizona)|48,9 °C
|Lebanon|États-Unis (Oregon)|48,9 °C
|Tunis|Tunisie|48,9 °C
|Bizerte|Tunisie|48,9 °C
|Siracusa|Italie|48,8 °C
|Benni Abbes|Algérie|48,7 °C
|Sarakhs|Iran|48,7 °C
|Bejaia|Algérie|48,4 °C
|Pelton Dam|États-Unis (Oregon)|48,3 °C
|Saragt|Turkménistan|48,2 °C
|Ashcroft|Canada|48,1 °C
|Remada|Tunisie|48,1 °C
## 2022 : 5 relevés
|Lieu|Pays|Température
|Onslow AP|Australie|50,7 °C
|Roebourne|Australie|50,5 °C
|Khor|Iran|48,7 °C
|Mandora|Australie|48,5 °C
|Karratha|Australie|48,4 °C
## 2023 : 20 relevés
|Lieu|Pays|Température
|Sanbao|Chine|52,2 °C
|Kirkuk|Irak|50,6 °C
|Agadir|Maroc|50,4 °C
|Touggourt|Algérie|50,3 °C
|Agadir Airport|Maroc|50,2 °C
|Beni Abbes|Algérie|49,4 °C
|Gabes|Tunisie|49,1 °C
|Medenine|Tunisie|49,1 °C
|Skikda|Algérie|49,0 °C
|Tunis|Tunisie|49,0 °C
|Tindouf|Algérie|48,9 °C
|Algiers|Algérie|48,7 °C
|Bam|Iran|48,6 °C
|Ghardaia|Algérie|48,5 °C
|Remada|Tunisie|48,5 °C
|Kozan|Turquie|48,4 °C
|Chlef|Algérie|48,3 °C
|Monastir|Tunisie|48,3 °C
|Annaba|Algérie|48,2 °C
|Tan Tan|Maroc|48,2 °C
## 2024 : 22 relevés
|Lieu|Pays / région|Température
|Makkah|Arabie saoudite|51,8 °C
|Al Ahsa|Arabie saoudite|51,3 °C
|Palm Springs|États-Unis (Californie)|51,1 °C
|Aswan|Égypte|50,9 °C
|Carnarvon|Australie|49,9 °C
|Tabas|Iran|49,7 °C
|Biskra|Algérie|49,6 °C
|Hayfield|États-Unis (Californie)|49,4 °C
|Geraldton|Australie|49,3 °C
|Sidhi|Inde|49,2 °C
|Pilani|Inde|49,0 °C
|Jhansi|Inde|49,0 °C
|Las Vegas|États-Unis (Nevada)|48,9 °C
|Rohtak|Inde|48,8 °C
|Kayes|Mali|48,5 °C
|Narnaul|Inde|48,5 °C
|Redding|États-Unis (Californie)|48,3 °C
|Wadi Dawasser|Arabie saoudite|48,3 °C
|Kasba Tadla|Maroc|48,3 °C
|Rewa|Inde|48,2 °C
|Parabardoo|Australie|48,1 °C
|Kalbarri|Australie|48,1 °C
## 2025 : 11 relevés
|Lieu|Pays|Température
|Kirkuk|Irak|51,0 °C
|Silopi|Turquie|50,5 °C
|Tabas|Iran|50,0 °C
|Khor|Iran|49,7 °C
|Aqaba|Jordanie|49,6 °C
|Bafq|Iran|49,3 °C
|Gascoyne Junction|Australie|49,2 °C
|Al Ayun|Sahara occidental|49,2 °C
|Turpan Dongkan|Chine|48,7 °C
|Chillas|Pakistan|48,5 °C
|Kalbarri|Australie|48,3 °C
## Les 10 températures les plus élevées de 2021 à 2025
|Rang|Lieu|Pays|Température
|1|Sanbao|Chine|52,2 °C
|2|Swiehan|Émirats arabes unis|51,8 °C
|2|Makkah|Arabie saoudite|51,8 °C
|4|Joba|Oman|51,6 °C
|5|Al Ahsa|Arabie saoudite|51,3 °C
|6|Palm Springs|États-Unis|51,1 °C
|7|Dammam|Arabie saoudite|51,0 °C
|7|Kirkuk|Irak|51,0 °C
|9|Aswan|Égypte|50,9 °C
|10|Onslow AP|Australie|50,7 °C
`;

export default function ExtremeHeat() {
    const blocs = TEXTE.trim().match(/(^\|.*$\n?)+|^.+$/gm) ?? [];

    return (
        <section className="space-y-3 text-sm">
            <h2 className="text-lg font-semibold">Températures maximales supérieures à 48 °C</h2>
            {blocs.map((bloc, i) => {
                if (bloc.startsWith('## ')) return <h3 key={i} className="pt-3 text-base font-semibold">{bloc.slice(3)}</h3>;
                if (bloc.startsWith('- ')) return <p key={i} className="pl-4">• {bloc.slice(2)}</p>;
                if (!bloc.startsWith('|')) return <p key={i}>{bloc}</p>;

                return (
                    <div key={i} className="overflow-x-auto rounded-md border">
                        <table className="w-full">
                            <tbody>
                                {bloc.trim().split('\n').map((ligne, j) => (
                                    <tr key={j} className={j === 0 ? 'bg-muted font-medium' : 'border-t'}>
                                        {ligne.slice(1).split('|').map((c, k) => <td key={k} className="px-3 py-1.5">{c}</td>)}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
            })}
        </section>
    );
}
