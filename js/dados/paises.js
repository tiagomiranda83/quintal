// código da bandeira | país | capital | longitude | latitude | continente
export const PAISES = `br|Brasil|Brasília|-47.9|-15.8|América do Sul
ar|Argentina|Buenos Aires|-58.4|-34.6|América do Sul
uy|Uruguai|Montevidéu|-56.2|-34.9|América do Sul
py|Paraguai|Assunção|-57.6|-25.3|América do Sul
cl|Chile|Santiago|-70.7|-33.4|América do Sul
pe|Peru|Lima|-77|-12|América do Sul
co|Colômbia|Bogotá|-74.1|4.7|América do Sul
ve|Venezuela|Caracas|-66.9|10.5|América do Sul
cu|Cuba|Havana|-82.4|23.1|América Central
pa|Panamá|Cidade do Panamá|-79.5|9|América Central
cr|Costa Rica|San José|-84.1|9.9|América Central
jm|Jamaica|Kingston|-76.8|18|América Central
mx|México|Cidade do México|-99.1|19.4|América do Norte
us|Estados Unidos|Washington|-77|38.9|América do Norte
ca|Canadá|Ottawa|-75.7|45.4|América do Norte
pt|Portugal|Lisboa|-9.1|38.7|Europa
es|Espanha|Madri|-3.7|40.4|Europa
fr|França|Paris|2.35|48.9|Europa
gb|Reino Unido|Londres|-0.1|51.5|Europa
ie|Irlanda|Dublin|-6.3|53.3|Europa
de|Alemanha|Berlim|13.4|52.5|Europa
it|Itália|Roma|12.5|41.9|Europa
gr|Grécia|Atenas|23.7|38|Europa
ch|Suíça|Berna|7.4|46.9|Europa
at|Áustria|Viena|16.4|48.2|Europa
be|Bélgica|Bruxelas|4.35|50.8|Europa
se|Suécia|Estocolmo|18.1|59.3|Europa
no|Noruega|Oslo|10.7|59.9|Europa
fi|Finlândia|Helsinque|24.9|60.2|Europa
dk|Dinamarca|Copenhague|12.6|55.7|Europa
is|Islândia|Reykjavik|-21.9|64.1|Europa
pl|Polônia|Varsóvia|21|52.2|Europa
ua|Ucrânia|Kiev|30.5|50.45|Europa
ru|Rússia|Moscou|37.6|55.75|Europa
tr|Turquia|Ancara|32.9|39.9|Ásia
eg|Egito|Cairo|31.2|30|África
ma|Marrocos|Rabat|-6.8|34|África
ng|Nigéria|Abuja|7.5|9.1|África
gh|Gana|Acra|-0.2|5.6|África
sn|Senegal|Dacar|-17.4|14.7|África
ke|Quênia|Nairóbi|36.8|-1.3|África
et|Etiópia|Adis Abeba|38.7|9|África
ao|Angola|Luanda|13.2|-8.8|África
mz|Moçambique|Maputo|32.6|-26|África
cv|Cabo Verde|Praia|-23.5|14.9|África
mg|Madagascar|Antananarivo|47.5|-18.9|África
sa|Arábia Saudita|Riade|46.7|24.7|Ásia
ae|Emirados Árabes Unidos|Abu Dhabi|54.4|24.5|Ásia
in|Índia|Nova Délhi|77.2|28.6|Ásia
np|Nepal|Catmandu|85.3|27.7|Ásia
cn|China|Pequim|116.4|39.9|Ásia
mn|Mongólia|Ulan Bator|106.9|47.9|Ásia
jp|Japão|Tóquio|139.7|35.7|Ásia
kr|Coreia do Sul|Seul|127|37.6|Ásia
th|Tailândia|Bangkok|100.5|13.75|Ásia
vn|Vietnã|Hanói|105.8|21|Ásia
ph|Filipinas|Manila|121|14.6|Ásia
id|Indonésia|Jacarta|106.8|-6.2|Ásia
au|Austrália|Camberra|149.1|-35.3|Oceania
nz|Nova Zelândia|Wellington|174.8|-41.3|Oceania`.split('\n').map((l) => { const [iso, pais, capital, lon, lat, cont] = l.split('|'); return { iso, pais, capital, c: [+lon, +lat], cont }; });
