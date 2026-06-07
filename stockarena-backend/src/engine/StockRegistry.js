const STOCKS = {
  // BANKING (10)
  HDFCBANK:   { symbol: 'HDFCBANK',   name: 'HDFC Bank',                    basePrice: 1642,  drift: 0.11, volatility: 0.22, meanReversionSpeed: 0.04, sector: 'Banking',   beta: 1.00, circuitLimit: 0.20 },
  ICICIBANK:  { symbol: 'ICICIBANK',  name: 'ICICI Bank',                   basePrice: 1187,  drift: 0.13, volatility: 0.27, meanReversionSpeed: 0.04, sector: 'Banking',   beta: 1.15, circuitLimit: 0.20 },
  SBIN:       { symbol: 'SBIN',       name: 'State Bank of India',           basePrice: 812,   drift: 0.14, volatility: 0.32, meanReversionSpeed: 0.04, sector: 'Banking',   beta: 1.30, circuitLimit: 0.20 },
  AXISBANK:   { symbol: 'AXISBANK',   name: 'Axis Bank',                    basePrice: 1124,  drift: 0.12, volatility: 0.28, meanReversionSpeed: 0.04, sector: 'Banking',   beta: 1.20, circuitLimit: 0.20 },
  KOTAKBANK:  { symbol: 'KOTAKBANK',  name: 'Kotak Mahindra Bank',           basePrice: 1876,  drift: 0.10, volatility: 0.24, meanReversionSpeed: 0.04, sector: 'Banking',   beta: 0.95, circuitLimit: 0.20 },
  INDUSINDBK: { symbol: 'INDUSINDBK', name: 'IndusInd Bank',                 basePrice: 1432,  drift: 0.11, volatility: 0.30, meanReversionSpeed: 0.04, sector: 'Banking',   beta: 1.25, circuitLimit: 0.20 },
  BANDHANBNK: { symbol: 'BANDHANBNK', name: 'Bandhan Bank',                  basePrice: 187,   drift: 0.08, volatility: 0.38, meanReversionSpeed: 0.04, sector: 'Banking',   beta: 1.50, circuitLimit: 0.20 },
  FEDERALBNK: { symbol: 'FEDERALBNK', name: 'Federal Bank',                  basePrice: 164,   drift: 0.10, volatility: 0.30, meanReversionSpeed: 0.04, sector: 'Banking',   beta: 1.20, circuitLimit: 0.20 },
  IDFCFIRSTB: { symbol: 'IDFCFIRSTB', name: 'IDFC First Bank',               basePrice: 89,    drift: 0.09, volatility: 0.40, meanReversionSpeed: 0.04, sector: 'Banking',   beta: 1.45, circuitLimit: 0.20 },
  CANBK:      { symbol: 'CANBK',      name: 'Canara Bank',                   basePrice: 112,   drift: 0.10, volatility: 0.38, meanReversionSpeed: 0.04, sector: 'Banking',   beta: 1.40, circuitLimit: 0.20 },

  // IT (10)
  TCS:        { symbol: 'TCS',        name: 'Tata Consultancy Services',     basePrice: 3842,  drift: 0.10, volatility: 0.24, meanReversionSpeed: 0.04, sector: 'IT',        beta: 0.90, circuitLimit: 0.20 },
  INFY:       { symbol: 'INFY',       name: 'Infosys',                       basePrice: 1487,  drift: 0.09, volatility: 0.26, meanReversionSpeed: 0.04, sector: 'IT',        beta: 0.95, circuitLimit: 0.20 },
  WIPRO:      { symbol: 'WIPRO',      name: 'Wipro',                         basePrice: 487,   drift: 0.08, volatility: 0.25, meanReversionSpeed: 0.04, sector: 'IT',        beta: 0.85, circuitLimit: 0.20 },
  HCLTECH:    { symbol: 'HCLTECH',    name: 'HCL Technologies',              basePrice: 1678,  drift: 0.10, volatility: 0.24, meanReversionSpeed: 0.04, sector: 'IT',        beta: 0.88, circuitLimit: 0.20 },
  TECHM:      { symbol: 'TECHM',      name: 'Tech Mahindra',                 basePrice: 1234,  drift: 0.09, volatility: 0.28, meanReversionSpeed: 0.04, sector: 'IT',        beta: 1.00, circuitLimit: 0.20 },
  LTIM:       { symbol: 'LTIM',       name: 'LTIMindtree',                   basePrice: 5420,  drift: 0.11, volatility: 0.27, meanReversionSpeed: 0.04, sector: 'IT',        beta: 1.05, circuitLimit: 0.20 },
  MPHASIS:    { symbol: 'MPHASIS',    name: 'Mphasis',                       basePrice: 2780,  drift: 0.10, volatility: 0.28, meanReversionSpeed: 0.04, sector: 'IT',        beta: 1.10, circuitLimit: 0.20 },
  PERSISTENT: { symbol: 'PERSISTENT', name: 'Persistent Systems',            basePrice: 4890,  drift: 0.12, volatility: 0.30, meanReversionSpeed: 0.04, sector: 'IT',        beta: 1.10, circuitLimit: 0.20 },
  COFORGE:    { symbol: 'COFORGE',    name: 'Coforge',                       basePrice: 7240,  drift: 0.12, volatility: 0.32, meanReversionSpeed: 0.04, sector: 'IT',        beta: 1.15, circuitLimit: 0.20 },
  KPITTECH:   { symbol: 'KPITTECH',   name: 'KPIT Technologies',             basePrice: 1876,  drift: 0.13, volatility: 0.35, meanReversionSpeed: 0.04, sector: 'IT',        beta: 1.20, circuitLimit: 0.20 },

  // ENERGY (10)
  RELIANCE:   { symbol: 'RELIANCE',   name: 'Reliance Industries',           basePrice: 2987,  drift: 0.12, volatility: 0.28, meanReversionSpeed: 0.04, sector: 'Energy',    beta: 1.10, circuitLimit: 0.20 },
  ONGC:       { symbol: 'ONGC',       name: 'ONGC',                          basePrice: 274,   drift: 0.08, volatility: 0.30, meanReversionSpeed: 0.04, sector: 'Energy',    beta: 1.15, circuitLimit: 0.20 },
  BPCL:       { symbol: 'BPCL',       name: 'BPCL',                          basePrice: 612,   drift: 0.09, volatility: 0.32, meanReversionSpeed: 0.04, sector: 'Energy',    beta: 1.20, circuitLimit: 0.20 },
  IOC:        { symbol: 'IOC',        name: 'Indian Oil Corp',               basePrice: 168,   drift: 0.08, volatility: 0.30, meanReversionSpeed: 0.04, sector: 'Energy',    beta: 1.15, circuitLimit: 0.20 },
  POWERGRID:  { symbol: 'POWERGRID',  name: 'Power Grid Corp',               basePrice: 312,   drift: 0.08, volatility: 0.22, meanReversionSpeed: 0.04, sector: 'Energy',    beta: 0.80, circuitLimit: 0.20 },
  NTPC:       { symbol: 'NTPC',       name: 'NTPC',                          basePrice: 378,   drift: 0.09, volatility: 0.24, meanReversionSpeed: 0.04, sector: 'Energy',    beta: 0.85, circuitLimit: 0.20 },
  ADANIGREEN: { symbol: 'ADANIGREEN', name: 'Adani Green Energy',            basePrice: 1876,  drift: 0.15, volatility: 0.45, meanReversionSpeed: 0.04, sector: 'Energy',    beta: 1.80, circuitLimit: 0.20 },
  TATAPOWER:  { symbol: 'TATAPOWER',  name: 'Tata Power',                    basePrice: 428,   drift: 0.12, volatility: 0.36, meanReversionSpeed: 0.04, sector: 'Energy',    beta: 1.40, circuitLimit: 0.20 },
  ADANIPORTS: { symbol: 'ADANIPORTS', name: 'Adani Ports',                   basePrice: 1342,  drift: 0.13, volatility: 0.34, meanReversionSpeed: 0.04, sector: 'Energy',    beta: 1.30, circuitLimit: 0.20 },
  GAIL:       { symbol: 'GAIL',       name: 'GAIL India',                    basePrice: 214,   drift: 0.08, volatility: 0.28, meanReversionSpeed: 0.04, sector: 'Energy',    beta: 1.00, circuitLimit: 0.20 },

  // FMCG (8)
  HINDUNILVR: { symbol: 'HINDUNILVR', name: 'Hindustan Unilever',            basePrice: 2398,  drift: 0.08, volatility: 0.18, meanReversionSpeed: 0.04, sector: 'FMCG',      beta: 0.70, circuitLimit: 0.20 },
  ITC:        { symbol: 'ITC',        name: 'ITC',                           basePrice: 478,   drift: 0.09, volatility: 0.20, meanReversionSpeed: 0.04, sector: 'FMCG',      beta: 0.75, circuitLimit: 0.20 },
  NESTLEIND:  { symbol: 'NESTLEIND',  name: 'Nestle India',                  basePrice: 2478,  drift: 0.07, volatility: 0.18, meanReversionSpeed: 0.04, sector: 'FMCG',      beta: 0.65, circuitLimit: 0.20 },
  BRITANNIA:  { symbol: 'BRITANNIA',  name: 'Britannia Industries',          basePrice: 5240,  drift: 0.08, volatility: 0.20, meanReversionSpeed: 0.04, sector: 'FMCG',      beta: 0.70, circuitLimit: 0.20 },
  DABUR:      { symbol: 'DABUR',      name: 'Dabur India',                   basePrice: 562,   drift: 0.07, volatility: 0.19, meanReversionSpeed: 0.04, sector: 'FMCG',      beta: 0.68, circuitLimit: 0.20 },
  MARICO:     { symbol: 'MARICO',     name: 'Marico',                        basePrice: 624,   drift: 0.08, volatility: 0.20, meanReversionSpeed: 0.04, sector: 'FMCG',      beta: 0.70, circuitLimit: 0.20 },
  GODREJCP:   { symbol: 'GODREJCP',   name: 'Godrej Consumer Products',      basePrice: 1187,  drift: 0.09, volatility: 0.22, meanReversionSpeed: 0.04, sector: 'FMCG',      beta: 0.75, circuitLimit: 0.20 },
  COLPAL:     { symbol: 'COLPAL',     name: 'Colgate-Palmolive India',       basePrice: 2876,  drift: 0.07, volatility: 0.18, meanReversionSpeed: 0.04, sector: 'FMCG',      beta: 0.65, circuitLimit: 0.20 },

  // AUTO (8)
  MARUTI:     { symbol: 'MARUTI',     name: 'Maruti Suzuki',                 basePrice: 12480, drift: 0.10, volatility: 0.24, meanReversionSpeed: 0.04, sector: 'Auto',      beta: 0.95, circuitLimit: 0.20 },
  TATAMOTORS: { symbol: 'TATAMOTORS', name: 'Tata Motors',                   basePrice: 987,   drift: 0.13, volatility: 0.35, meanReversionSpeed: 0.04, sector: 'Auto',      beta: 1.40, circuitLimit: 0.20 },
  MM:         { symbol: 'MM',         name: 'Mahindra & Mahindra',           basePrice: 2134,  drift: 0.12, volatility: 0.28, meanReversionSpeed: 0.04, sector: 'Auto',      beta: 1.10, circuitLimit: 0.20 },
  'BAJAJ-AUTO': { symbol: 'BAJAJ-AUTO', name: 'Bajaj Auto',                  basePrice: 9240,  drift: 0.10, volatility: 0.24, meanReversionSpeed: 0.04, sector: 'Auto',      beta: 0.90, circuitLimit: 0.20 },
  EICHERMOT:  { symbol: 'EICHERMOT',  name: 'Eicher Motors',                 basePrice: 4678,  drift: 0.10, volatility: 0.26, meanReversionSpeed: 0.04, sector: 'Auto',      beta: 0.95, circuitLimit: 0.20 },
  HEROMOTOCO: { symbol: 'HEROMOTOCO', name: 'Hero MotoCorp',                 basePrice: 4980,  drift: 0.08, volatility: 0.22, meanReversionSpeed: 0.04, sector: 'Auto',      beta: 0.85, circuitLimit: 0.20 },
  TVSMOTOR:   { symbol: 'TVSMOTOR',   name: 'TVS Motor Company',             basePrice: 2340,  drift: 0.11, volatility: 0.28, meanReversionSpeed: 0.04, sector: 'Auto',      beta: 1.10, circuitLimit: 0.20 },
  ASHOKLEY:   { symbol: 'ASHOKLEY',   name: 'Ashok Leyland',                 basePrice: 234,   drift: 0.10, volatility: 0.34, meanReversionSpeed: 0.04, sector: 'Auto',      beta: 1.35, circuitLimit: 0.20 },

  // FINANCE / NBFC (8)
  BAJFINANCE: { symbol: 'BAJFINANCE', name: 'Bajaj Finance',                 basePrice: 7124,  drift: 0.15, volatility: 0.35, meanReversionSpeed: 0.04, sector: 'Finance',   beta: 1.40, circuitLimit: 0.20 },
  BAJAJFINSV: { symbol: 'BAJAJFINSV', name: 'Bajaj Finserv',                 basePrice: 1678,  drift: 0.12, volatility: 0.30, meanReversionSpeed: 0.04, sector: 'Finance',   beta: 1.25, circuitLimit: 0.20 },
  CHOLAFIN:   { symbol: 'CHOLAFIN',   name: 'Cholamandalam Investment',      basePrice: 1342,  drift: 0.13, volatility: 0.32, meanReversionSpeed: 0.04, sector: 'Finance',   beta: 1.30, circuitLimit: 0.20 },
  MUTHOOTFIN: { symbol: 'MUTHOOTFIN', name: 'Muthoot Finance',               basePrice: 1876,  drift: 0.11, volatility: 0.30, meanReversionSpeed: 0.04, sector: 'Finance',   beta: 1.20, circuitLimit: 0.20 },
  SBICARD:    { symbol: 'SBICARD',    name: 'SBI Cards',                     basePrice: 876,   drift: 0.11, volatility: 0.32, meanReversionSpeed: 0.04, sector: 'Finance',   beta: 1.30, circuitLimit: 0.20 },
  PFC:        { symbol: 'PFC',        name: 'Power Finance Corp',            basePrice: 487,   drift: 0.12, volatility: 0.34, meanReversionSpeed: 0.04, sector: 'Finance',   beta: 1.35, circuitLimit: 0.20 },
  RECLTD:     { symbol: 'RECLTD',     name: 'REC Limited',                   basePrice: 534,   drift: 0.12, volatility: 0.34, meanReversionSpeed: 0.04, sector: 'Finance',   beta: 1.35, circuitLimit: 0.20 },
  LICHSGFIN:  { symbol: 'LICHSGFIN',  name: 'LIC Housing Finance',           basePrice: 678,   drift: 0.10, volatility: 0.30, meanReversionSpeed: 0.04, sector: 'Finance',   beta: 1.20, circuitLimit: 0.20 },

  // PHARMA (8)
  SUNPHARMA:  { symbol: 'SUNPHARMA',  name: 'Sun Pharmaceutical',            basePrice: 1678,  drift: 0.10, volatility: 0.26, meanReversionSpeed: 0.04, sector: 'Pharma',    beta: 0.90, circuitLimit: 0.20 },
  DRREDDY:    { symbol: 'DRREDDY',    name: 'Dr Reddys Laboratories',        basePrice: 6240,  drift: 0.09, volatility: 0.24, meanReversionSpeed: 0.04, sector: 'Pharma',    beta: 0.85, circuitLimit: 0.20 },
  CIPLA:      { symbol: 'CIPLA',      name: 'Cipla',                         basePrice: 1487,  drift: 0.09, volatility: 0.24, meanReversionSpeed: 0.04, sector: 'Pharma',    beta: 0.88, circuitLimit: 0.20 },
  DIVISLAB:   { symbol: 'DIVISLAB',   name: 'Divis Laboratories',            basePrice: 4780,  drift: 0.08, volatility: 0.26, meanReversionSpeed: 0.04, sector: 'Pharma',    beta: 0.85, circuitLimit: 0.20 },
  APOLLOHOSP: { symbol: 'APOLLOHOSP', name: 'Apollo Hospitals',              basePrice: 7120,  drift: 0.12, volatility: 0.28, meanReversionSpeed: 0.04, sector: 'Pharma',    beta: 1.00, circuitLimit: 0.20 },
  LUPIN:      { symbol: 'LUPIN',      name: 'Lupin',                         basePrice: 1876,  drift: 0.09, volatility: 0.28, meanReversionSpeed: 0.04, sector: 'Pharma',    beta: 0.95, circuitLimit: 0.20 },
  BIOCON:     { symbol: 'BIOCON',     name: 'Biocon',                        basePrice: 312,   drift: 0.08, volatility: 0.35, meanReversionSpeed: 0.04, sector: 'Pharma',    beta: 1.10, circuitLimit: 0.20 },
  AUROPHARMA: { symbol: 'AUROPHARMA', name: 'Aurobindo Pharma',              basePrice: 1234,  drift: 0.09, volatility: 0.30, meanReversionSpeed: 0.04, sector: 'Pharma',    beta: 1.05, circuitLimit: 0.20 },

  // METALS (8)
  TATASTEEL:  { symbol: 'TATASTEEL',  name: 'Tata Steel',                    basePrice: 164,   drift: 0.10, volatility: 0.36, meanReversionSpeed: 0.04, sector: 'Metals',    beta: 1.40, circuitLimit: 0.20 },
  JSWSTEEL:   { symbol: 'JSWSTEEL',   name: 'JSW Steel',                     basePrice: 912,   drift: 0.11, volatility: 0.34, meanReversionSpeed: 0.04, sector: 'Metals',    beta: 1.35, circuitLimit: 0.20 },
  HINDALCO:   { symbol: 'HINDALCO',   name: 'Hindalco Industries',           basePrice: 678,   drift: 0.10, volatility: 0.32, meanReversionSpeed: 0.04, sector: 'Metals',    beta: 1.30, circuitLimit: 0.20 },
  VEDL:       { symbol: 'VEDL',       name: 'Vedanta',                       basePrice: 478,   drift: 0.12, volatility: 0.40, meanReversionSpeed: 0.04, sector: 'Metals',    beta: 1.50, circuitLimit: 0.20 },
  SAIL:       { symbol: 'SAIL',       name: 'Steel Authority of India',      basePrice: 134,   drift: 0.08, volatility: 0.38, meanReversionSpeed: 0.04, sector: 'Metals',    beta: 1.45, circuitLimit: 0.20 },
  NMDC:       { symbol: 'NMDC',       name: 'NMDC',                          basePrice: 234,   drift: 0.09, volatility: 0.34, meanReversionSpeed: 0.04, sector: 'Metals',    beta: 1.30, circuitLimit: 0.20 },
  JINDALSTEL: { symbol: 'JINDALSTEL', name: 'Jindal Steel and Power',        basePrice: 987,   drift: 0.11, volatility: 0.38, meanReversionSpeed: 0.04, sector: 'Metals',    beta: 1.45, circuitLimit: 0.20 },
  NATIONALUM: { symbol: 'NATIONALUM', name: 'National Aluminium',            basePrice: 187,   drift: 0.09, volatility: 0.36, meanReversionSpeed: 0.04, sector: 'Metals',    beta: 1.35, circuitLimit: 0.20 },

  // TELECOM (4)
  BHARTIARTL: { symbol: 'BHARTIARTL', name: 'Bharti Airtel',                 basePrice: 1487,  drift: 0.12, volatility: 0.26, meanReversionSpeed: 0.04, sector: 'Telecom',   beta: 1.05, circuitLimit: 0.20 },
  IDEA:       { symbol: 'IDEA',       name: 'Vodafone Idea',                 basePrice: 14,    drift: 0.05, volatility: 0.55, meanReversionSpeed: 0.04, sector: 'Telecom',   beta: 1.80, circuitLimit: 0.20 },
  TATACOMM:   { symbol: 'TATACOMM',   name: 'Tata Communications',           basePrice: 1876,  drift: 0.10, volatility: 0.30, meanReversionSpeed: 0.04, sector: 'Telecom',   beta: 1.10, circuitLimit: 0.20 },
  HFCL:       { symbol: 'HFCL',       name: 'HFCL',                          basePrice: 98,    drift: 0.09, volatility: 0.42, meanReversionSpeed: 0.04, sector: 'Telecom',   beta: 1.50, circuitLimit: 0.20 },

  // CONSUMER / RETAIL (8)
  TITAN:      { symbol: 'TITAN',      name: 'Titan Company',                 basePrice: 3678,  drift: 0.12, volatility: 0.28, meanReversionSpeed: 0.04, sector: 'Consumer',  beta: 1.10, circuitLimit: 0.20 },
  ASIANPAINT: { symbol: 'ASIANPAINT', name: 'Asian Paints',                  basePrice: 2987,  drift: 0.09, volatility: 0.22, meanReversionSpeed: 0.04, sector: 'Consumer',  beta: 0.85, circuitLimit: 0.20 },
  HAVELLS:    { symbol: 'HAVELLS',    name: 'Havells India',                 basePrice: 1678,  drift: 0.10, volatility: 0.26, meanReversionSpeed: 0.04, sector: 'Consumer',  beta: 1.00, circuitLimit: 0.20 },
  DMART:      { symbol: 'DMART',      name: 'Avenue Supermarts',             basePrice: 4876,  drift: 0.10, volatility: 0.26, meanReversionSpeed: 0.04, sector: 'Consumer',  beta: 1.00, circuitLimit: 0.20 },
  NYKAA:      { symbol: 'NYKAA',      name: 'FSN E-Commerce Nykaa',          basePrice: 187,   drift: 0.08, volatility: 0.42, meanReversionSpeed: 0.04, sector: 'Consumer',  beta: 1.50, circuitLimit: 0.20 },
  ZOMATO:     { symbol: 'ZOMATO',     name: 'Zomato',                        basePrice: 234,   drift: 0.10, volatility: 0.45, meanReversionSpeed: 0.04, sector: 'Consumer',  beta: 1.60, circuitLimit: 0.20 },
  PAYTM:      { symbol: 'PAYTM',      name: 'One97 Communications',          basePrice: 567,   drift: 0.07, volatility: 0.50, meanReversionSpeed: 0.04, sector: 'Consumer',  beta: 1.70, circuitLimit: 0.20 },
  POLICYBZR:  { symbol: 'POLICYBZR',  name: 'PB Fintech Policybazaar',       basePrice: 1456,  drift: 0.11, volatility: 0.45, meanReversionSpeed: 0.04, sector: 'Consumer',  beta: 1.55, circuitLimit: 0.20 },

  // CEMENT (6)
  ULTRACEMCO: { symbol: 'ULTRACEMCO', name: 'UltraTech Cement',              basePrice: 11240, drift: 0.09, volatility: 0.24, meanReversionSpeed: 0.04, sector: 'Cement',    beta: 0.90, circuitLimit: 0.20 },
  GRASIM:     { symbol: 'GRASIM',     name: 'Grasim Industries',             basePrice: 2678,  drift: 0.09, volatility: 0.26, meanReversionSpeed: 0.04, sector: 'Cement',    beta: 0.95, circuitLimit: 0.20 },
  AMBUJACEM:  { symbol: 'AMBUJACEM',  name: 'Ambuja Cements',                basePrice: 634,   drift: 0.08, volatility: 0.26, meanReversionSpeed: 0.04, sector: 'Cement',    beta: 0.90, circuitLimit: 0.20 },
  ACC:        { symbol: 'ACC',        name: 'ACC',                           basePrice: 2134,  drift: 0.08, volatility: 0.26, meanReversionSpeed: 0.04, sector: 'Cement',    beta: 0.92, circuitLimit: 0.20 },
  SHREECEM:   { symbol: 'SHREECEM',   name: 'Shree Cement',                  basePrice: 26780, drift: 0.08, volatility: 0.24, meanReversionSpeed: 0.04, sector: 'Cement',    beta: 0.88, circuitLimit: 0.20 },
  RAMCOCEM:   { symbol: 'RAMCOCEM',   name: 'Ramco Cements',                 basePrice: 876,   drift: 0.09, volatility: 0.28, meanReversionSpeed: 0.04, sector: 'Cement',    beta: 0.95, circuitLimit: 0.20 },

  // INFRA / REAL ESTATE (6)
  LT:         { symbol: 'LT',         name: 'Larsen and Toubro',             basePrice: 3678,  drift: 0.11, volatility: 0.26, meanReversionSpeed: 0.04, sector: 'Infra',     beta: 1.05, circuitLimit: 0.20 },
  DLF:        { symbol: 'DLF',        name: 'DLF',                           basePrice: 876,   drift: 0.12, volatility: 0.34, meanReversionSpeed: 0.04, sector: 'Infra',     beta: 1.40, circuitLimit: 0.20 },
  GODREJPROP: { symbol: 'GODREJPROP', name: 'Godrej Properties',             basePrice: 2678,  drift: 0.12, volatility: 0.34, meanReversionSpeed: 0.04, sector: 'Infra',     beta: 1.35, circuitLimit: 0.20 },
  OBEROIRLTY: { symbol: 'OBEROIRLTY', name: 'Oberoi Realty',                 basePrice: 1876,  drift: 0.11, volatility: 0.32, meanReversionSpeed: 0.04, sector: 'Infra',     beta: 1.30, circuitLimit: 0.20 },
  PRESTIGE:   { symbol: 'PRESTIGE',   name: 'Prestige Estates',              basePrice: 1678,  drift: 0.12, volatility: 0.34, meanReversionSpeed: 0.04, sector: 'Infra',     beta: 1.35, circuitLimit: 0.20 },
  PHOENIXLTD: { symbol: 'PHOENIXLTD', name: 'Phoenix Mills',                 basePrice: 3456,  drift: 0.11, volatility: 0.32, meanReversionSpeed: 0.04, sector: 'Infra',     beta: 1.30, circuitLimit: 0.20 },

  // INSURANCE (4)
  HDFCLIFE:   { symbol: 'HDFCLIFE',   name: 'HDFC Life Insurance',           basePrice: 678,   drift: 0.09, volatility: 0.24, meanReversionSpeed: 0.04, sector: 'Insurance', beta: 0.90, circuitLimit: 0.20 },
  SBILIFE:    { symbol: 'SBILIFE',    name: 'SBI Life Insurance',            basePrice: 1567,  drift: 0.08, volatility: 0.22, meanReversionSpeed: 0.04, sector: 'Insurance', beta: 0.85, circuitLimit: 0.20 },
  ICICIPRU:   { symbol: 'ICICIPRU',   name: 'ICICI Prudential Life',         basePrice: 678,   drift: 0.09, volatility: 0.24, meanReversionSpeed: 0.04, sector: 'Insurance', beta: 0.90, circuitLimit: 0.20 },
  LICI:       { symbol: 'LICI',       name: 'Life Insurance Corp',           basePrice: 987,   drift: 0.08, volatility: 0.20, meanReversionSpeed: 0.04, sector: 'Insurance', beta: 0.80, circuitLimit: 0.20 },

  // OTHERS (10)
  ADANIENT:   { symbol: 'ADANIENT',   name: 'Adani Enterprises',             basePrice: 3456,  drift: 0.15, volatility: 0.45, meanReversionSpeed: 0.04, sector: 'Others',    beta: 1.70, circuitLimit: 0.20 },
  TATACHEM:   { symbol: 'TATACHEM',   name: 'Tata Chemicals',                basePrice: 1123,  drift: 0.10, volatility: 0.30, meanReversionSpeed: 0.04, sector: 'Others',    beta: 1.20, circuitLimit: 0.20 },
  UPL:        { symbol: 'UPL',        name: 'UPL',                           basePrice: 567,   drift: 0.09, volatility: 0.36, meanReversionSpeed: 0.04, sector: 'Others',    beta: 1.30, circuitLimit: 0.20 },
  PIDILITIND: { symbol: 'PIDILITIND', name: 'Pidilite Industries',           basePrice: 2987,  drift: 0.09, volatility: 0.24, meanReversionSpeed: 0.04, sector: 'Others',    beta: 0.95, circuitLimit: 0.20 },
  BERGEPAINT: { symbol: 'BERGEPAINT', name: 'Berger Paints',                 basePrice: 534,   drift: 0.09, volatility: 0.24, meanReversionSpeed: 0.04, sector: 'Others',    beta: 0.92, circuitLimit: 0.20 },
  'MCDOWELL-N': { symbol: 'MCDOWELL-N', name: 'United Spirits',             basePrice: 1123,  drift: 0.09, volatility: 0.26, meanReversionSpeed: 0.04, sector: 'Others',    beta: 1.00, circuitLimit: 0.20 },
  BALKRISIND: { symbol: 'BALKRISIND', name: 'Balkrishna Industries',         basePrice: 2876,  drift: 0.11, volatility: 0.30, meanReversionSpeed: 0.04, sector: 'Others',    beta: 1.10, circuitLimit: 0.20 },
  PAGEIND:    { symbol: 'PAGEIND',    name: 'Page Industries',               basePrice: 43210, drift: 0.09, volatility: 0.26, meanReversionSpeed: 0.04, sector: 'Others',    beta: 0.95, circuitLimit: 0.20 },
  VOLTAS:     { symbol: 'VOLTAS',     name: 'Voltas',                        basePrice: 1456,  drift: 0.10, volatility: 0.28, meanReversionSpeed: 0.04, sector: 'Others',    beta: 1.05, circuitLimit: 0.20 },
  WHIRLPOOL:  { symbol: 'WHIRLPOOL',  name: 'Whirlpool of India',            basePrice: 1876,  drift: 0.09, volatility: 0.26, meanReversionSpeed: 0.04, sector: 'Others',    beta: 1.00, circuitLimit: 0.20 },
};

module.exports = STOCKS;
