/* PC FLIPPER PRO — base hardware de référence.
   Caractéristiques issues des fiches constructeurs (Intel ARK, AMD, NVIDIA, Intel Arc).
   Aucun prix ici : les prix viennent uniquement des comparables que tu saisis.
   Format CPU : [modèle, marque, socket, cœurs, threads, boost GHz, année, TDP W, mémoire, famille]
   Format GPU : [modèle, marque, VRAM Go (liste si plusieurs versions), année, TDP W, architecture] */
(function (root) {
  'use strict';
  const CPU_RAW = [
    // Intel 4e gen (Haswell) — LGA1150, DDR3
    ['i3-4130','Intel','LGA1150',2,4,3.4,2013,54,'DDR3','i4'],
    ['i5-4460','Intel','LGA1150',4,4,3.4,2014,84,'DDR3','i4'],
    ['i5-4590','Intel','LGA1150',4,4,3.7,2014,84,'DDR3','i4'],
    ['i5-4690','Intel','LGA1150',4,4,3.9,2014,84,'DDR3','i4'],
    ['i5-4690K','Intel','LGA1150',4,4,3.9,2014,88,'DDR3','i4'],
    ['i7-4770','Intel','LGA1150',4,8,3.9,2013,84,'DDR3','i4'],
    ['i7-4770K','Intel','LGA1150',4,8,3.9,2013,84,'DDR3','i4'],
    ['i7-4790','Intel','LGA1150',4,8,4.0,2014,84,'DDR3','i4'],
    ['i7-4790K','Intel','LGA1150',4,8,4.4,2014,88,'DDR3','i4'],
    // 6e gen (Skylake) — LGA1151 v1
    ['i3-6100','Intel','LGA1151 (6e/7e gen)',2,4,3.7,2015,51,'DDR4','i6'],
    ['i5-6400','Intel','LGA1151 (6e/7e gen)',4,4,3.3,2015,65,'DDR4','i6'],
    ['i5-6500','Intel','LGA1151 (6e/7e gen)',4,4,3.6,2015,65,'DDR4','i6'],
    ['i5-6600','Intel','LGA1151 (6e/7e gen)',4,4,3.9,2015,65,'DDR4','i6'],
    ['i5-6600K','Intel','LGA1151 (6e/7e gen)',4,4,3.9,2015,91,'DDR4','i6'],
    ['i7-6700','Intel','LGA1151 (6e/7e gen)',4,8,4.0,2015,65,'DDR4','i6'],
    ['i7-6700K','Intel','LGA1151 (6e/7e gen)',4,8,4.2,2015,91,'DDR4','i6'],
    // 7e gen (Kaby Lake)
    ['i3-7100','Intel','LGA1151 (6e/7e gen)',2,4,3.9,2017,51,'DDR4','i7'],
    ['i5-7400','Intel','LGA1151 (6e/7e gen)',4,4,3.5,2017,65,'DDR4','i7'],
    ['i5-7500','Intel','LGA1151 (6e/7e gen)',4,4,3.8,2017,65,'DDR4','i7'],
    ['i5-7600K','Intel','LGA1151 (6e/7e gen)',4,4,4.2,2017,91,'DDR4','i7'],
    ['i7-7700','Intel','LGA1151 (6e/7e gen)',4,8,4.2,2017,65,'DDR4','i7'],
    ['i7-7700K','Intel','LGA1151 (6e/7e gen)',4,8,4.5,2017,91,'DDR4','i7'],
    // 8e gen (Coffee Lake) — LGA1151 v2
    ['i3-8100','Intel','LGA1151 (8e/9e gen)',4,4,3.6,2017,65,'DDR4','i8'],
    ['i5-8400','Intel','LGA1151 (8e/9e gen)',6,6,4.0,2017,65,'DDR4','i8'],
    ['i5-8500','Intel','LGA1151 (8e/9e gen)',6,6,4.1,2018,65,'DDR4','i8'],
    ['i5-8600K','Intel','LGA1151 (8e/9e gen)',6,6,4.3,2017,95,'DDR4','i8'],
    ['i7-8700','Intel','LGA1151 (8e/9e gen)',6,12,4.6,2017,65,'DDR4','i8'],
    ['i7-8700K','Intel','LGA1151 (8e/9e gen)',6,12,4.7,2017,95,'DDR4','i8'],
    // 9e gen
    ['i3-9100F','Intel','LGA1151 (8e/9e gen)',4,4,4.2,2019,65,'DDR4','i9'],
    ['i5-9400F','Intel','LGA1151 (8e/9e gen)',6,6,4.1,2019,65,'DDR4','i9'],
    ['i5-9600K','Intel','LGA1151 (8e/9e gen)',6,6,4.6,2018,95,'DDR4','i9'],
    ['i7-9700','Intel','LGA1151 (8e/9e gen)',8,8,4.7,2019,65,'DDR4','i9'],
    ['i7-9700K','Intel','LGA1151 (8e/9e gen)',8,8,4.9,2018,95,'DDR4','i9'],
    ['i9-9900K','Intel','LGA1151 (8e/9e gen)',8,16,5.0,2018,95,'DDR4','i9'],
    // 10e gen (Comet Lake) — LGA1200
    ['i3-10100F','Intel','LGA1200',4,8,4.3,2020,65,'DDR4','i10'],
    ['i5-10400F','Intel','LGA1200',6,12,4.3,2020,65,'DDR4','i10'],
    ['i5-10600K','Intel','LGA1200',6,12,4.8,2020,125,'DDR4','i10'],
    ['i7-10700','Intel','LGA1200',8,16,4.8,2020,65,'DDR4','i10'],
    ['i7-10700K','Intel','LGA1200',8,16,5.1,2020,125,'DDR4','i10'],
    ['i9-10900K','Intel','LGA1200',10,20,5.3,2020,125,'DDR4','i10'],
    // 11e gen (Rocket Lake)
    ['i5-11400F','Intel','LGA1200',6,12,4.4,2021,65,'DDR4','i11'],
    ['i5-11600K','Intel','LGA1200',6,12,4.9,2021,125,'DDR4','i11'],
    ['i7-11700K','Intel','LGA1200',8,16,5.0,2021,125,'DDR4','i11'],
    ['i9-11900K','Intel','LGA1200',8,16,5.3,2021,125,'DDR4','i11'],
    // 12e gen (Alder Lake) — LGA1700, DDR4 ou DDR5 selon carte mère
    ['i3-12100F','Intel','LGA1700',4,8,4.3,2022,58,'DDR4/DDR5','i12'],
    ['i5-12400F','Intel','LGA1700',6,12,4.4,2022,65,'DDR4/DDR5','i12'],
    ['i5-12600K','Intel','LGA1700',10,16,4.9,2021,125,'DDR4/DDR5','i12'],
    ['i7-12700F','Intel','LGA1700',12,20,4.9,2022,65,'DDR4/DDR5','i12'],
    ['i7-12700K','Intel','LGA1700',12,20,5.0,2021,125,'DDR4/DDR5','i12'],
    ['i9-12900K','Intel','LGA1700',16,24,5.2,2021,125,'DDR4/DDR5','i12'],
    // 13e gen (Raptor Lake)
    ['i5-13400F','Intel','LGA1700',10,16,4.6,2023,65,'DDR4/DDR5','i13'],
    ['i5-13600K','Intel','LGA1700',14,20,5.1,2022,125,'DDR4/DDR5','i13'],
    ['i7-13700F','Intel','LGA1700',16,24,5.2,2023,65,'DDR4/DDR5','i13'],
    ['i7-13700K','Intel','LGA1700',16,24,5.4,2022,125,'DDR4/DDR5','i13'],
    ['i9-13900K','Intel','LGA1700',24,32,5.8,2022,125,'DDR4/DDR5','i13'],
    // 14e gen
    ['i5-14400F','Intel','LGA1700',10,16,4.7,2024,65,'DDR4/DDR5','i14'],
    ['i5-14600K','Intel','LGA1700',14,20,5.3,2023,125,'DDR4/DDR5','i14'],
    ['i7-14700F','Intel','LGA1700',20,28,5.4,2024,65,'DDR4/DDR5','i14'],
    ['i7-14700K','Intel','LGA1700',20,28,5.6,2023,125,'DDR4/DDR5','i14'],
    ['i9-14900K','Intel','LGA1700',24,32,6.0,2023,125,'DDR4/DDR5','i14'],
    // Core Ultra 200S (Arrow Lake) — LGA1851, DDR5
    ['Core Ultra 5 245K','Intel','LGA1851',14,14,5.2,2024,125,'DDR5','u2'],
    ['Core Ultra 7 265K','Intel','LGA1851',20,20,5.5,2024,125,'DDR5','u2'],
    ['Core Ultra 9 285K','Intel','LGA1851',24,24,5.7,2024,125,'DDR5','u2'],
    // AMD Ryzen 1000 — AM4, DDR4
    ['Ryzen 3 1200','AMD','AM4',4,4,3.4,2017,65,'DDR4','r1'],
    ['Ryzen 5 1600','AMD','AM4',6,12,3.6,2017,65,'DDR4','r1'],
    ['Ryzen 7 1700','AMD','AM4',8,16,3.7,2017,65,'DDR4','r1'],
    ['Ryzen 7 1700X','AMD','AM4',8,16,3.8,2017,95,'DDR4','r1'],
    ['Ryzen 7 1800X','AMD','AM4',8,16,4.0,2017,95,'DDR4','r1'],
    // Ryzen 2000
    ['Ryzen 3 2200G','AMD','AM4',4,4,3.7,2018,65,'DDR4','r2'],
    ['Ryzen 5 2400G','AMD','AM4',4,8,3.9,2018,65,'DDR4','r2'],
    ['Ryzen 5 2600','AMD','AM4',6,12,3.9,2018,65,'DDR4','r2'],
    ['Ryzen 5 2600X','AMD','AM4',6,12,4.2,2018,95,'DDR4','r2'],
    ['Ryzen 7 2700','AMD','AM4',8,16,4.1,2018,65,'DDR4','r2'],
    ['Ryzen 7 2700X','AMD','AM4',8,16,4.3,2018,105,'DDR4','r2'],
    // Ryzen 3000
    ['Ryzen 3 3100','AMD','AM4',4,8,3.9,2020,65,'DDR4','r3'],
    ['Ryzen 3 3300X','AMD','AM4',4,8,4.3,2020,65,'DDR4','r3'],
    ['Ryzen 3 3200G','AMD','AM4',4,4,4.0,2019,65,'DDR4','r3g'],
    ['Ryzen 5 3400G','AMD','AM4',4,8,4.2,2019,65,'DDR4','r3g'],
    ['Ryzen 5 3600','AMD','AM4',6,12,4.2,2019,65,'DDR4','r3'],
    ['Ryzen 5 3600X','AMD','AM4',6,12,4.4,2019,95,'DDR4','r3'],
    ['Ryzen 7 3700X','AMD','AM4',8,16,4.4,2019,65,'DDR4','r3'],
    ['Ryzen 7 3800X','AMD','AM4',8,16,4.5,2019,105,'DDR4','r3'],
    ['Ryzen 9 3900X','AMD','AM4',12,24,4.6,2019,105,'DDR4','r3'],
    ['Ryzen 9 3950X','AMD','AM4',16,32,4.7,2019,105,'DDR4','r3'],
    // Ryzen 5000
    ['Ryzen 5 5500','AMD','AM4',6,12,4.2,2022,65,'DDR4','r5'],
    ['Ryzen 5 5600','AMD','AM4',6,12,4.4,2022,65,'DDR4','r5'],
    ['Ryzen 5 5600X','AMD','AM4',6,12,4.6,2020,65,'DDR4','r5'],
    ['Ryzen 5 5600G','AMD','AM4',6,12,4.4,2021,65,'DDR4','r5'],
    ['Ryzen 5 5600X3D','AMD','AM4',6,12,4.4,2023,105,'DDR4','r5'],
    ['Ryzen 7 5700G','AMD','AM4',8,16,4.6,2021,65,'DDR4','r5'],
    ['Ryzen 7 5700X','AMD','AM4',8,16,4.6,2022,65,'DDR4','r5'],
    ['Ryzen 7 5700X3D','AMD','AM4',8,16,4.1,2024,105,'DDR4','r5'],
    ['Ryzen 7 5800X','AMD','AM4',8,16,4.7,2020,105,'DDR4','r5'],
    ['Ryzen 7 5800X3D','AMD','AM4',8,16,4.5,2022,105,'DDR4','r5'],
    ['Ryzen 9 5900X','AMD','AM4',12,24,4.8,2020,105,'DDR4','r5'],
    ['Ryzen 9 5950X','AMD','AM4',16,32,4.9,2020,105,'DDR4','r5'],
    // Ryzen 7000 — AM5, DDR5
    ['Ryzen 5 7500F','AMD','AM5',6,12,5.0,2023,65,'DDR5','r7'],
    ['Ryzen 5 7600','AMD','AM5',6,12,5.1,2023,65,'DDR5','r7'],
    ['Ryzen 5 7600X','AMD','AM5',6,12,5.3,2022,105,'DDR5','r7'],
    ['Ryzen 7 7700','AMD','AM5',8,16,5.3,2023,65,'DDR5','r7'],
    ['Ryzen 7 7700X','AMD','AM5',8,16,5.4,2022,105,'DDR5','r7'],
    ['Ryzen 7 7800X3D','AMD','AM5',8,16,5.0,2023,120,'DDR5','r7'],
    ['Ryzen 9 7900','AMD','AM5',12,24,5.4,2023,65,'DDR5','r7'],
    ['Ryzen 9 7900X','AMD','AM5',12,24,5.6,2022,170,'DDR5','r7'],
    ['Ryzen 9 7900X3D','AMD','AM5',12,24,5.6,2023,120,'DDR5','r7'],
    ['Ryzen 9 7950X','AMD','AM5',16,32,5.7,2022,170,'DDR5','r7'],
    ['Ryzen 9 7950X3D','AMD','AM5',16,32,5.7,2023,120,'DDR5','r7'],
    ['Ryzen 5 8600G','AMD','AM5',6,12,5.0,2024,65,'DDR5','r8'],
    ['Ryzen 7 8700G','AMD','AM5',8,16,5.1,2024,65,'DDR5','r8'],
    // Ryzen 9000
    ['Ryzen 5 9600X','AMD','AM5',6,12,5.4,2024,65,'DDR5','r9'],
    ['Ryzen 7 9700X','AMD','AM5',8,16,5.5,2024,65,'DDR5','r9'],
    ['Ryzen 7 9800X3D','AMD','AM5',8,16,5.2,2024,120,'DDR5','r9'],
    ['Ryzen 9 9900X','AMD','AM5',12,24,5.6,2024,120,'DDR5','r9'],
    ['Ryzen 9 9900X3D','AMD','AM5',12,24,5.5,2025,120,'DDR5','r9'],
    ['Ryzen 9 9950X','AMD','AM5',16,32,5.7,2024,170,'DDR5','r9'],
    ['Ryzen 9 9950X3D','AMD','AM5',16,32,5.7,2025,170,'DDR5','r9'],
  ];

  const GPU_RAW = [
    // NVIDIA Maxwell
    ['GTX 960','NVIDIA',[2,4],2015,120,'Maxwell'],
    ['GTX 970','NVIDIA',[4],2014,145,'Maxwell'],
    ['GTX 980','NVIDIA',[4],2014,165,'Maxwell'],
    ['GTX 980 Ti','NVIDIA',[6],2015,250,'Maxwell'],
    // Pascal
    ['GTX 1050','NVIDIA',[2],2016,75,'Pascal'],
    ['GTX 1050 Ti','NVIDIA',[4],2016,75,'Pascal'],
    ['GTX 1060','NVIDIA',[3,6],2016,120,'Pascal'],
    ['GTX 1070','NVIDIA',[8],2016,150,'Pascal'],
    ['GTX 1070 Ti','NVIDIA',[8],2017,180,'Pascal'],
    ['GTX 1080','NVIDIA',[8],2016,180,'Pascal'],
    ['GTX 1080 Ti','NVIDIA',[11],2017,250,'Pascal'],
    // Turing
    ['GTX 1650','NVIDIA',[4],2019,75,'Turing'],
    ['GTX 1650 Super','NVIDIA',[4],2019,100,'Turing'],
    ['GTX 1660','NVIDIA',[6],2019,120,'Turing'],
    ['GTX 1660 Super','NVIDIA',[6],2019,125,'Turing'],
    ['GTX 1660 Ti','NVIDIA',[6],2019,120,'Turing'],
    ['RTX 2060','NVIDIA',[6,12],2019,160,'Turing'],
    ['RTX 2060 Super','NVIDIA',[8],2019,175,'Turing'],
    ['RTX 2070','NVIDIA',[8],2018,175,'Turing'],
    ['RTX 2070 Super','NVIDIA',[8],2019,215,'Turing'],
    ['RTX 2080','NVIDIA',[8],2018,215,'Turing'],
    ['RTX 2080 Super','NVIDIA',[8],2019,250,'Turing'],
    ['RTX 2080 Ti','NVIDIA',[11],2018,250,'Turing'],
    // Ampere
    ['RTX 3050','NVIDIA',[6,8],2022,130,'Ampere'],
    ['RTX 3060','NVIDIA',[8,12],2021,170,'Ampere'],
    ['RTX 3060 Ti','NVIDIA',[8],2020,200,'Ampere'],
    ['RTX 3070','NVIDIA',[8],2020,220,'Ampere'],
    ['RTX 3070 Ti','NVIDIA',[8],2021,290,'Ampere'],
    ['RTX 3080','NVIDIA',[10,12],2020,320,'Ampere'],
    ['RTX 3080 Ti','NVIDIA',[12],2021,350,'Ampere'],
    ['RTX 3090','NVIDIA',[24],2020,350,'Ampere'],
    ['RTX 3090 Ti','NVIDIA',[24],2022,450,'Ampere'],
    // Ada Lovelace
    ['RTX 4060','NVIDIA',[8],2023,115,'Ada Lovelace'],
    ['RTX 4060 Ti','NVIDIA',[8,16],2023,160,'Ada Lovelace'],
    ['RTX 4070','NVIDIA',[12],2023,200,'Ada Lovelace'],
    ['RTX 4070 Super','NVIDIA',[12],2024,220,'Ada Lovelace'],
    ['RTX 4070 Ti','NVIDIA',[12],2023,285,'Ada Lovelace'],
    ['RTX 4070 Ti Super','NVIDIA',[16],2024,285,'Ada Lovelace'],
    ['RTX 4080','NVIDIA',[16],2022,320,'Ada Lovelace'],
    ['RTX 4080 Super','NVIDIA',[16],2024,320,'Ada Lovelace'],
    ['RTX 4090','NVIDIA',[24],2022,450,'Ada Lovelace'],
    // Blackwell
    ['RTX 5060','NVIDIA',[8],2025,145,'Blackwell'],
    ['RTX 5060 Ti','NVIDIA',[8,16],2025,180,'Blackwell'],
    ['RTX 5070','NVIDIA',[12],2025,250,'Blackwell'],
    ['RTX 5070 Ti','NVIDIA',[16],2025,300,'Blackwell'],
    ['RTX 5080','NVIDIA',[16],2025,360,'Blackwell'],
    ['RTX 5090','NVIDIA',[32],2025,575,'Blackwell'],
    // AMD Polaris / Vega
    ['RX 470','AMD',[4,8],2016,120,'Polaris'],
    ['RX 480','AMD',[4,8],2016,150,'Polaris'],
    ['RX 570','AMD',[4,8],2017,150,'Polaris'],
    ['RX 580','AMD',[4,8],2017,185,'Polaris'],
    ['RX 590','AMD',[8],2018,225,'Polaris'],
    ['RX Vega 56','AMD',[8],2017,210,'Vega'],
    ['RX Vega 64','AMD',[8],2017,295,'Vega'],
    // RDNA
    ['RX 5500 XT','AMD',[4,8],2019,130,'RDNA'],
    ['RX 5600 XT','AMD',[6],2020,150,'RDNA'],
    ['RX 5700','AMD',[8],2019,180,'RDNA'],
    ['RX 5700 XT','AMD',[8],2019,225,'RDNA'],
    // RDNA 2
    ['RX 6400','AMD',[4],2022,53,'RDNA 2'],
    ['RX 6500 XT','AMD',[4,8],2022,107,'RDNA 2'],
    ['RX 6600','AMD',[8],2021,132,'RDNA 2'],
    ['RX 6600 XT','AMD',[8],2021,160,'RDNA 2'],
    ['RX 6650 XT','AMD',[8],2022,180,'RDNA 2'],
    ['RX 6700 XT','AMD',[12],2021,230,'RDNA 2'],
    ['RX 6750 XT','AMD',[12],2022,250,'RDNA 2'],
    ['RX 6800','AMD',[16],2020,250,'RDNA 2'],
    ['RX 6800 XT','AMD',[16],2020,300,'RDNA 2'],
    ['RX 6900 XT','AMD',[16],2020,300,'RDNA 2'],
    ['RX 6950 XT','AMD',[16],2022,335,'RDNA 2'],
    // RDNA 3
    ['RX 7600','AMD',[8],2023,165,'RDNA 3'],
    ['RX 7600 XT','AMD',[16],2024,190,'RDNA 3'],
    ['RX 7700 XT','AMD',[12],2023,245,'RDNA 3'],
    ['RX 7800 XT','AMD',[16],2023,263,'RDNA 3'],
    ['RX 7900 GRE','AMD',[16],2023,260,'RDNA 3'],
    ['RX 7900 XT','AMD',[20],2022,315,'RDNA 3'],
    ['RX 7900 XTX','AMD',[24],2022,355,'RDNA 3'],
    // RDNA 4
    ['RX 9060 XT','AMD',[8,16],2025,160,'RDNA 4'],
    ['RX 9070','AMD',[16],2025,220,'RDNA 4'],
    ['RX 9070 XT','AMD',[16],2025,304,'RDNA 4'],
    // Intel Arc
    ['Arc A380','Intel',[6],2022,75,'Alchemist'],
    ['Arc A750','Intel',[8],2022,225,'Alchemist'],
    ['Arc A770','Intel',[8,16],2022,225,'Alchemist'],
    ['Arc B570','Intel',[10],2025,150,'Battlemage'],
    ['Arc B580','Intel',[12],2024,190,'Battlemage'],
  ];

  /* Chipsets : socket, mémoire, familles CPU supportées d'office (ok)
     et familles qui demandent une mise à jour du BIOS (bios). */
  const F = (ok, bios) => ({ ok: ok, bios: bios || [] });
  const CHIPSETS = {
    H81:['Intel','LGA1150','DDR3',F(['i4'])], B85:['Intel','LGA1150','DDR3',F(['i4'])],
    H87:['Intel','LGA1150','DDR3',F(['i4'])], Z87:['Intel','LGA1150','DDR3',F(['i4'])],
    H97:['Intel','LGA1150','DDR3',F(['i4'])], Z97:['Intel','LGA1150','DDR3',F(['i4'])],
    H110:['Intel','LGA1151 (6e/7e gen)','DDR4',F(['i6'],['i7'])], B150:['Intel','LGA1151 (6e/7e gen)','DDR4',F(['i6'],['i7'])],
    H170:['Intel','LGA1151 (6e/7e gen)','DDR4',F(['i6'],['i7'])], Z170:['Intel','LGA1151 (6e/7e gen)','DDR4',F(['i6'],['i7'])],
    B250:['Intel','LGA1151 (6e/7e gen)','DDR4',F(['i6','i7'])], H270:['Intel','LGA1151 (6e/7e gen)','DDR4',F(['i6','i7'])],
    Z270:['Intel','LGA1151 (6e/7e gen)','DDR4',F(['i6','i7'])],
    H310:['Intel','LGA1151 (8e/9e gen)','DDR4',F(['i8'],['i9'])], B360:['Intel','LGA1151 (8e/9e gen)','DDR4',F(['i8'],['i9'])],
    B365:['Intel','LGA1151 (8e/9e gen)','DDR4',F(['i8','i9'])], H370:['Intel','LGA1151 (8e/9e gen)','DDR4',F(['i8'],['i9'])],
    Z370:['Intel','LGA1151 (8e/9e gen)','DDR4',F(['i8'],['i9'])], Z390:['Intel','LGA1151 (8e/9e gen)','DDR4',F(['i8','i9'])],
    H410:['Intel','LGA1200','DDR4',F(['i10'])], B460:['Intel','LGA1200','DDR4',F(['i10'])],
    H470:['Intel','LGA1200','DDR4',F(['i10'],['i11'])], Z490:['Intel','LGA1200','DDR4',F(['i10'],['i11'])],
    H510:['Intel','LGA1200','DDR4',F(['i10','i11'])], B560:['Intel','LGA1200','DDR4',F(['i10','i11'])],
    H570:['Intel','LGA1200','DDR4',F(['i10','i11'])], Z590:['Intel','LGA1200','DDR4',F(['i10','i11'])],
    H610:['Intel','LGA1700','DDR4/DDR5',F(['i12'],['i13','i14'])], B660:['Intel','LGA1700','DDR4/DDR5',F(['i12'],['i13','i14'])],
    H670:['Intel','LGA1700','DDR4/DDR5',F(['i12'],['i13','i14'])], Z690:['Intel','LGA1700','DDR4/DDR5',F(['i12'],['i13','i14'])],
    B760:['Intel','LGA1700','DDR4/DDR5',F(['i12','i13'],['i14'])], H770:['Intel','LGA1700','DDR4/DDR5',F(['i12','i13'],['i14'])],
    Z790:['Intel','LGA1700','DDR4/DDR5',F(['i12','i13'],['i14'])],
    H810:['Intel','LGA1851','DDR5',F(['u2'])], B860:['Intel','LGA1851','DDR5',F(['u2'])], Z890:['Intel','LGA1851','DDR5',F(['u2'])],
    A320:['AMD','AM4','DDR4',F(['r1','r2'],['r3','r3g','r5'])], B350:['AMD','AM4','DDR4',F(['r1'],['r2','r3','r3g','r5'])],
    X370:['AMD','AM4','DDR4',F(['r1'],['r2','r3','r3g','r5'])], B450:['AMD','AM4','DDR4',F(['r1','r2'],['r3','r3g','r5'])],
    X470:['AMD','AM4','DDR4',F(['r1','r2'],['r3','r3g','r5'])], A520:['AMD','AM4','DDR4',F(['r3','r5'])],
    B550:['AMD','AM4','DDR4',F(['r3','r5'])], X570:['AMD','AM4','DDR4',F(['r2','r3','r3g'],['r5'])],
    A620:['AMD','AM5','DDR5',F(['r7'],['r8','r9'])], B650:['AMD','AM5','DDR5',F(['r7'],['r8','r9'])],
    B650E:['AMD','AM5','DDR5',F(['r7'],['r8','r9'])], X670:['AMD','AM5','DDR5',F(['r7'],['r8','r9'])],
    X670E:['AMD','AM5','DDR5',F(['r7'],['r8','r9'])], B850:['AMD','AM5','DDR5',F(['r7','r8','r9'])],
    X870:['AMD','AM5','DDR5',F(['r7','r8','r9'])], X870E:['AMD','AM5','DDR5',F(['r7','r8','r9'])],
  };

  const FAMILY_LABEL = {
    i4:'Intel Core 4e gen', i6:'Intel Core 6e gen', i7:'Intel Core 7e gen', i8:'Intel Core 8e gen', i9:'Intel Core 9e gen',
    i10:'Intel Core 10e gen', i11:'Intel Core 11e gen', i12:'Intel Core 12e gen', i13:'Intel Core 13e gen', i14:'Intel Core 14e gen',
    u2:'Intel Core Ultra 200S', r1:'Ryzen 1000', r2:'Ryzen 2000', r3:'Ryzen 3000', r3g:'Ryzen 3000G (APU)', r5:'Ryzen 5000',
    r7:'Ryzen 7000', r8:'Ryzen 8000G', r9:'Ryzen 9000',
  };

  const norm = s => String(s || '').toLowerCase().replace(/core\s+/g, '').replace(/[\s\-_]+/g, '');

  const CPUS = CPU_RAW.map(r => ({ model: r[0], brand: r[1], socket: r[2], cores: r[3], threads: r[4], boost: r[5],
    year: r[6], tdp: r[7], mem: r[8], family: r[9], key: norm(r[0]) }));
  const GPUS = GPU_RAW.map(r => ({ model: r[0], brand: r[1], vram: r[2], year: r[3], tdp: r[4], arch: r[5], key: norm(r[0]) }));

  /* Recherche CPU tolérante aux variantes F / K / KF (mêmes caractéristiques sauf iGPU / overclocking). */
  // dernier "mot" numérique du modèle : 3600x, 10400f, 265k, 5800x3d…
  const tail = raw => { const m = String(raw || '').toLowerCase().match(/(\d{3,5}[a-z0-9]*)(?!.*\d{3})/); return m ? m[1] : ''; };
  CPUS.forEach(c => { c.tail = tail(c.model); });
  const strip = t => t.replace(/(kf|ks|k|f)$/, '');
  function findCpu(name) {
    const k = norm(name), t = tail(name);
    if (!t) return null;
    const exact = CPUS.find(c => c.key === k) || CPUS.find(c => c.tail === t);
    if (exact) return { cpu: exact, variant: false };
    // variantes F / K / KF : mêmes cœurs, même socket
    const base = strip(t), suf = t.slice(base.length);
    const cands = CPUS.filter(c => strip(c.tail) === base);
    if (!cands.length) return null;
    const pick = cands.find(c => suf.includes('k') && c.tail.endsWith('k')) || cands.find(c => suf.includes('f') && c.tail.endsWith('f')) || cands[0];
    return { cpu: pick, variant: true };
  }
  function findGpu(name) {
    const k = norm(name);
    if (!k) return null;
    const exact = GPUS.find(g => g.key === k);
    if (exact) return exact;
    // le plus long modèle contenu dans le texte (évite que "RTX 4070" capte "RTX 4070 Ti")
    let best = null;
    GPUS.forEach(g => { if (k.includes(g.key) && (!best || g.key.length > best.key.length)) best = g; });
    return best;
  }
  function chipset(name) {
    const k = String(name || '').toUpperCase().replace(/\s+/g, '');
    const c = CHIPSETS[k];
    return c ? { name: k, brand: c[0], socket: c[1], mem: c[2], support: c[3] } : null;
  }
  function cpuOnChipset(cpu, cs) {
    if (!cpu || !cs) return { state: 'inconnu', msg: 'Processeur ou chipset inconnu.' };
    if (cpu.socket !== cs.socket) return { state: 'incompatible', msg: `Socket différent : ${cpu.socket} contre ${cs.socket}.` };
    if (cs.support.ok.includes(cpu.family)) return { state: 'ok', msg: `${FAMILY_LABEL[cpu.family]} supporté nativement par ${cs.name}.` };
    if (cs.support.bios.includes(cpu.family)) return { state: 'bios', msg: `${FAMILY_LABEL[cpu.family]} sur ${cs.name} : mise à jour du BIOS nécessaire (vérifier la page support du modèle exact de carte mère).` };
    return { state: 'incompatible', msg: `${FAMILY_LABEL[cpu.family]} non supporté par le chipset ${cs.name}.` };
  }

  const API = { CPUS, GPUS, CHIPSETS, FAMILY_LABEL, findCpu, findGpu, chipset, cpuOnChipset, norm };
  root.HW = API;
  if (typeof module !== 'undefined') module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
