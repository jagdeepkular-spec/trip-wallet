// Chemists and hospitals in each city, from Google Maps on the date below.
// chem: [name, address, phone, 1 = listed as open 24 hours, lat, lon]. hosp: [name, address, phone, 1 = has an emergency room listed, lat, lon].
window.GUIDE_HELP_CHECKED = '2026-12-25';
window.GUIDE_HELP = {
  'Dubai': {
    chem: [
      ['LIFE Pharmacy, Al Wasl Road', 'Al Wasl Rd', '+97145615513', 1, 25.21232, 55.25766],
      ['MedX Pharmacy, Downtown Dubai', 'Bellevue Towers, Burj Khalifa Blvd', '+971561143300', 1, 25.18707, 55.27580],
      ['Aster Pharmacy, Bur Dubai', 'Khalid Bin Al Waleed Rd', '+97143863800', 1, 25.25986, 55.29384],
      ['Pharmacy for Less New Grand One', 'Khalid Bin Al Waleed Rd, next to ADCB Bank', '+97143518474', 1, 25.25649, 55.30047],
      ['Al Manara Pharmacy, Al Maktoum', 'Emirates Concorde Hotel Tower, Al Maktoum Rd', '+971564226717', 1, 25.26008, 55.32120],
      ['LIFE New Doha Pharmacy', 'White Swan Building, Sheikh Zayed Rd', '+97143328385', 1, 25.22267, 55.28194],
      ['Gems Pharmacy', 'Sheikh Zayed Rd, near Sofitel Downtown', '+971525962255', 1, 25.20048, 55.26951],
      ['Medicina Pharmacy, DXB Tower', 'DXB Tower, Sheikh Zayed Rd', '+971554237115', 1, 25.21377, 55.27581]
    ],
    hosp: [
      ['Dubai Hospital', '222 Al Khaleej St', '', 0, 25.28537, 55.32163],
      ['Medeor Hospital Dubai', 'Sheikh Khalifa Bin Zayed Rd, Bur Dubai', '', 0, 25.25729, 55.30679],
      ['Emirates Specialty Hospital', 'Building 62, Dubai Healthcare City', '', 0, 25.23195, 55.31750],
      ['Aster Hospital, Mankhool', 'Kuwait St, Al Raffa', '', 0, 25.25220, 55.28878],
      ['International Modern Hospital', 'Port Rashid Rd, Al Mankhool', '', 0, 25.24868, 55.28321],
      ['Emirates Hospital Jumeirah', 'Jumeirah Beach Rd, near Dubai Canal', '', 0, 25.19675, 55.23686]
    ]
  },
  'Vancouver': {
    chem: [
      ['Shoppers Drug Mart, Davie Street', '1125 Davie St', '+16046692424', 1, 49.28098, -123.13150],
      ['London Drugs', '710 Granville St', '+16044484802', 0, 49.28215, -123.11817],
      ['Davie Pharmacy', '1232 Davie St', '+16045599952', 0, 49.28216, -123.13418],
      ['Rexall, Pender Street', '88 W Pender St', '+16046834244', 0, 49.27981, -123.10674],
      ['Downtown Vancouver Pharmacy', '1102 W Pender St', '+16048441808', 0, 49.28743, -123.12077],
      ['Rexall, Granville Street', '499 Granville St', '+16048016991', 0, 49.28491, -123.11479],
      ['Shoppers Drug Mart, Broadway', '370 E Broadway', '+16048733558', 0, 49.26235, -123.09712]
    ],
    hosp: [
      ['St. Paul’s Hospital', '1081 Burrard St', '', 1, 49.28063, -123.12801],
      ['Vancouver General Hospital', '920 W 10th Ave', '', 1, 49.26203, -123.12449],
      ['Mount Saint Joseph Hospital', '3080 Prince Edward St', '', 1, 49.25843, -123.09627],
      ['BC Children’s Hospital (children only)', '4480 Oak St, Entrance 55', '', 1, 49.24542, -123.12358],
      ['Lions Gate Hospital, North Vancouver', '231 15th St E', '', 1, 49.32109, -123.06906],
      ['UBC Hospital', '2211 Wesbrook Mall', '', 1, 49.26408, -123.24550]
    ]
  },
  'Barcelona': {
    chem: [
      ['Farmàcia Clapés', 'La Rambla, 98', '+34933012843', 1, 41.38230, 2.17258],
      ['Farmàcia Torres', 'Carrer d’Aribau, 62', '+34934539220', 1, 41.38868, 2.15917],
      ['Farmàcia Laguna', 'Carrer de Provença, 459', '+34934551207', 1, 41.40526, 2.17522],
      ['Farmàcia Aragó 1', 'Carrer d’Aragó, 1', '+34932296070', 1, 41.37827, 2.14601],
      ['Farmàcia Maragall 177', 'Passeig Maragall, 177', '+34933519507', 1, 41.42289, 2.17822]
    ],
    hosp: [
      ['Hospital del Mar', 'Passeig Marítim de la Barceloneta, 25', '', 1, 41.38325, 2.19366],
      ['Hospital Clínic', 'Carrer de Villarroel, 170', '', 1, 41.38943, 2.15221],
      ['Hospital Dos de Maig', 'Carrer del Dos de Maig, 196', '', 1, 41.41064, 2.17688],
      ['Vall d’Hebron University Hospital', 'Passeig de la Vall d’Hebron, 129', '', 1, 41.42785, 2.14211],
      ['Teknon Medical Centre', 'Carrer de la Marquesa de Vilallonga, 12', '', 1, 41.40651, 2.12647],
      ['Hospital de Barcelona', 'Avinguda Diagonal, 660', '', 0, 41.38959, 2.13014]
    ]
  },
  'Palma de Mallorca': {
    chem: [
      ['Farmacia Balanguera', 'Carrer de la Balanguera, 15', '+34971458788', 1, 39.57831, 2.64123],
      ['Farmacia 24 Horas Porto Pi', 'Avinguda de Joan Miró, 186', '+34971909015', 1, 39.55244, 2.62134],
      ['Farmàcia Gaspar Real', 'Carrer Aragó, 70', '+34971272501', 1, 39.57833, 2.66263]
    ],
    hosp: [
      ['Hospital Universitario Son Espases', 'Carretera de Valldemossa, 79', '', 1, 39.60688, 2.64426],
      ['Hospital Juaneda Miramar', 'Camí de la Vileta, 30', '', 1, 39.58432, 2.63122],
      ['Hospital Quirónsalud Palmaplanas', 'Camí dels Reis, 308', '', 1, 39.59909, 2.64359],
      ['Hospital Son Llàtzer', 'Carretera de Manacor, km 4', '', 1, 39.57384, 2.70273],
      ['Hospital de la Cruz Roja Española', 'Carrer de Pons i Gallarza, 90', '', 0, 39.58410, 2.65339]
    ]
  },
  'Marseille': {
    chem: [
      ['Pharmacie du Vieux-Port', '4 Quai du Port', '+33491900057', 0, 43.29637, 5.37357],
      ['Pharmacie du Ferry', '50 Quai du Port', '+33491907954', 0, 43.29653, 5.37125],
      ['Pharmacie La Joliette', '5 Place de la Joliette', '', 0, 43.30445, 5.36658]
    ],
    hosp: [
      ['Hôpital Européen Marseille', '6 Rue Désirée Clary', '+33413427000', 1, 43.31011, 5.37263],
      ['Hôpital de la Timone', '264 Rue Saint-Pierre', '+33413429700', 1, 43.29056, 5.40289],
      ['Hôpital Nord', 'Chemin des Bourrely', '+33491380000', 1, 43.37937, 5.36231],
      ['Hôpital Saint Joseph', '26 Boulevard de Louvain', '+33491806500', 0, 43.27649, 5.39218]
    ]
  },
  'La Spezia': {
    chem: [
      ['Farmacia Croce Verde', 'Corso Cavour, 274', '+390187714940', 0, 44.10812, 9.81411],
      ['Farmacia Della Stazione', 'Via Fiume, 75', '+390187706147', 0, 44.10971, 9.81588],
      ['Farmacia Argentieri', 'Via Vittorio Veneto, 117', '+390187511179', 0, 44.10909, 9.82914],
      ['Farmacia Del Porto', 'Via Vittorio Veneto, 154', '+390187734006', 0, 44.11220, 9.83347],
      ['Farmacia di Marola', 'Via Nicolò Fieschi, 218', '+390187731248', 0, 44.08962, 9.81931],
      ['Farmacia Dell’Arsenale', 'Via Monfalcone, 300', '+390187716856', 0, 44.11273, 9.80278]
    ],
    hosp: [['Ospedale Civile Sant’Andrea', '', '', 0, 44.11182, 9.83207]]
  },
  'Rome': {
    chem: [
      ['Farmacia Cola di Rienzo', 'Via Cola di Rienzo, 213/215', '+39063243130', 1, 41.90758, 12.46307],
      ['Farmacia Gellini', 'Corso d’Italia, 100', '+390644249750', 1, 41.91032, 12.50029],
      ['Farmacia Trastevere', 'Viale di Trastevere, 80H', '+39065810259', 1, 41.88356, 12.46921],
      ['Farmacia San Gabriele', 'Via Nomentana, 564', '+390686897306', 1, 41.93667, 12.53936]
    ],
    hosp: [
      ['Policlinico Umberto I', 'Viale del Policlinico, 155', '', 1, 41.90678, 12.51064],
      ['Ospedale San Giovanni Addolorata', 'Via dell’Amba Aradam, 8', '', 1, 41.88611, 12.50263],
      ['Fatebenefratelli Isola Tiberina', 'Via di Ponte Quattro Capi, 39', '', 0, 41.89088, 12.47698],
      ['Ospedale Bambino Gesù (children only)', 'Gianicolo', '', 1, 41.89778, 12.46068],
      ['Ospedale San Camillo Forlanini', 'Circonvallazione Gianicolense, 87', '', 1, 41.86940, 12.45527],
      ['Policlinico Agostino Gemelli', 'Largo Agostino Gemelli, 8', '', 1, 41.93066, 12.43104]
    ]
  },
  'Naples': {
    chem: [
      ['Farmacia Helvethia', 'Corso Umberto I, 290', '+390815548894', 1, 40.85127, 14.26698],
      ['Farmacia Cozzolino & Vecchione', 'Corso Umberto I, 393', '+390815540404', 1, 40.85125, 14.26754],
      ['Farmacia Di Lullo', 'Via Pavia, 24-27', '+39081268303', 1, 40.85508, 14.27293],
      ['Farma Spa San Carlo', 'Corso Giuseppe Garibaldi, 218', '+39081449306', 1, 40.86189, 14.26630],
      ['Farmacia Cannone', 'Via Alessandro Scarlatti, 79/85', '+390815781302', 1, 40.84384, 14.23253],
      ['Farmacia Alfani', 'Via Francesco Cilea, 122', '+390815604582', 1, 40.84308, 14.22069]
    ],
    hosp: [
      ['Ospedale dei Pellegrini', 'Via Portamedina alla Pignasecca, 41', '', 0, 40.84701, 14.24670],
      ['Ospedale Antonio Cardarelli', 'Via Antonio Cardarelli, 9', '', 1, 40.86377, 14.22559],
      ['Ospedale San Paolo', 'Via Terracina, 219', '', 0, 40.82710, 14.18232],
      ['Ospedale del Mare', 'Via Enrico Russo, 11', '', 0, 40.85097, 14.34447],
      ['Ospedale Fatebenefratelli', 'Via Alessandro Manzoni, 220', '', 0, 40.81511, 14.19988]
    ]
  }
};
