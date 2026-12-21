export const wealthSource = 'https://www.forbes.com/sites/chasewithorn/2026/03/10/forbes-worlds-billionaires-list-2026-the-top-200/';

interface InvestorDeal {
  company: string;
  investor: string;
  amount: string;
  detail: string;
  url: string;
}

interface InvestorProfile {
  slug: string;
  name: string;
  market: string;
  industry: string;
  industrySlugs: [string, ...string[]];
  description: string;
  netWorth: string;
  wealthSourceUrl?: string;
  deals: [InvestorDeal, InvestorDeal];
  photo: {
    file: string;
    author: string;
    license: string;
    licenseUrl: string;
    width: number;
    height: number;
  };
}

export const investorProfiles: InvestorProfile[] = [
  {
    slug: 'mukesh-ambani',
    name: 'Mukesh Ambani',
    market: 'India',
    industry: 'Energy, telecom and retail',
    industrySlugs: ['manufacturing-industrial', 'retail-commerce'],
    description: 'Ambani chairs Reliance Industries, which spans petrochemicals, retail and digital services. Its Jio business expanded Reliance into consumer telecommunications, while its new energy business invested in solar manufacturing.',
    netWorth: '$99.7 billion',
    deals: [
      {
        company: 'REC Solar Holdings',
        investor: 'Reliance New Energy Solar',
        amount: '$771 million',
        detail: 'Enterprise value of the 2021 acquisition.',
        url: 'https://www.ril.com/sites/default/files/2023-01/Media-Release-RIL-REC-10102021.pdf',
      },
      {
        company: 'Reliance–Disney joint venture',
        investor: 'Reliance Industries',
        amount: 'About $1.4 billion',
        detail: 'Investment announced in 2024 to fund the Indian media venture’s growth.',
        url: 'https://thewaltdisneycompany.com/news/disney-reliance-joint-venture/',
      },
    ],
    photo: {
      file: 'Flickr_-_World_Economic_Forum_-_Ambani.jpg',
      author: 'World Economic Forum',
      license: 'CC BY-SA 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
      width: 800,
      height: 533,
    },
  },
  {
    slug: 'elon-musk',
    name: 'Elon Musk',
    market: 'United States',
    industry: 'Electric vehicles, aerospace and AI',
    industrySlugs: ['manufacturing-industrial', 'information-technology'],
    description: 'Musk leads Tesla and founded SpaceX. His businesses span electric vehicles, rocket launches and satellite internet. He also led the acquisition of Twitter, which was later renamed X.',
    netWorth: '$839 billion',
    deals: [
      {
        company: 'Twitter (now X)',
        investor: 'Elon Musk and co-investors',
        amount: '$44 billion',
        detail: 'Total value of the 2022 acquisition led by Musk.',
        url: 'https://www.investing.com/news/stock-market-news/elon-musk-completes-44-billion-acquisition-of-twitter-2924649',
      },
      {
        company: 'SpaceX',
        investor: 'Tesla',
        amount: '$2 billion',
        detail: 'Tesla invested in SpaceX common stock in March 2026, following its initial agreement to invest in xAI.',
        url: 'https://www.sec.gov/Archives/edgar/data/1318605/000162828026026673/tsla-20260331.htm',
      },
    ],
    photo: {
      file: 'DOGE_Elon_Musk_in_2025_(cropped).jpg',
      author: 'Molly Riley / The White House',
      license: 'Public domain',
      licenseUrl: 'https://commons.wikimedia.org/wiki/Template:PD-USGov-POTUS',
      width: 607,
      height: 605,
    },
  },
  {
    slug: 'mark-zuckerberg',
    name: 'Mark Zuckerberg',
    market: 'United States',
    industry: 'Consumer technology and AI',
    industrySlugs: ['information-technology'],
    description: 'Zuckerberg co-founded Facebook and leads Meta, the company behind Facebook, Instagram and WhatsApp. Meta’s investment in Scale AI expanded its ties to a company that prepares data and evaluates AI models.',
    netWorth: '$222 billion',
    deals: [
      {
        company: 'Scale AI',
        investor: 'Meta Platforms',
        amount: '$14.3 billion',
        detail: 'Reported value of the June 2025 investment.',
        url: 'https://apnews.com/article/53dffc56355460a232439c76d1ccf22b',
      },
      {
        company: 'WhatsApp',
        investor: 'Facebook (now Meta)',
        amount: 'About $16 billion',
        detail: 'Cash and stock announced in 2014, plus $3 billion in restricted stock units.',
        url: 'https://investor.atmeta.com/investor-news/press-release-details/2014/Facebook-to-Acquire-WhatsApp/default.aspx',
      },
    ],
    photo: {
      file: 'Mark_Zuckerberg_(2025).jpg',
      author: 'Jeff Sainlar / Meta',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      width: 639,
      height: 880,
    },
  },
  {
    slug: 'bernard-arnault',
    name: 'Bernard Arnault',
    market: 'France',
    industry: 'Luxury goods and retail',
    industrySlugs: ['retail-commerce'],
    description: 'Arnault leads LVMH, the group behind Louis Vuitton, Dior and Sephora. Buying Tiffany & Co. expanded its jewelry business and added a major American luxury brand.',
    netWorth: '$171 billion with family',
    deals: [
      {
        company: 'Tiffany & Co.',
        investor: 'LVMH',
        amount: '$15.8 billion',
        detail: 'Agreed price for the acquisition, which closed in 2021.',
        url: 'https://www.marketscreener.com/news/latest/LVMH-completes-15-8-bln-Tiffany-takeover-32142159/',
      },
      {
        company: 'Belmond',
        investor: 'LVMH',
        amount: '$3.2 billion',
        detail: 'Enterprise value announced in 2018 for the luxury hospitality group.',
        url: 'https://www.lvmh.com/en/publications/lvmh-reaches-an-agreement-with-belmond-to-increase-its-presence-in-the-ultimate-hospitality-world',
      },
    ],
    photo: {
      file: 'Bernard_Arnault_(3)_-_2017_(cropped).jpg',
      author: 'Jérémy Barande',
      license: 'CC BY-SA 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
      width: 674,
      height: 880,
    },
  },
  {
    slug: 'jensen-huang',
    name: 'Jensen Huang',
    market: 'United States',
    industry: 'Semiconductors and computing',
    industrySlugs: ['information-technology', 'manufacturing-industrial'],
    description: 'Huang co-founded NVIDIA, which makes graphics processors and computing systems for uses including AI. NVIDIA paired an Intel stock investment with plans to develop chips for data centers and personal computers.',
    netWorth: '$154 billion',
    deals: [
      {
        company: 'Intel',
        investor: 'NVIDIA',
        amount: '$5 billion',
        detail: 'Announced investment in Intel common stock in September 2025.',
        url: 'https://www.intc.com/news-events/press-releases/detail/1750/nvidia-and-intel-to-develop-ai-infrastructure-and-personal',
      },
      {
        company: 'Mellanox Technologies',
        investor: 'NVIDIA',
        amount: '$7 billion',
        detail: 'Value of the data center networking acquisition completed in 2020.',
        url: 'https://nvidianews.nvidia.com/news/nvidia-completes-acquisition-of-mellanox-creating-major-force-driving-next-gen-data-centers',
      },
    ],
    photo: {
      file: 'Jensen_Huang_20231109.jpg',
      author: 'Office of the President, Taiwan',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
      width: 811,
      height: 880,
    },
  },
  {
    slug: 'michael-dell',
    name: 'Michael Dell',
    market: 'United States',
    industry: 'Enterprise computing and data storage',
    industrySlugs: ['information-technology'],
    description: 'Dell founded the computer company that grew into Dell Technologies. The EMC acquisition brought enterprise storage and, at the time, a controlling stake in VMware into the group.',
    netWorth: '$141 billion',
    deals: [
      {
        company: 'EMC',
        investor: 'Dell and its investment partners',
        amount: 'About $67 billion',
        detail: 'Announced value of the transaction, which closed in 2016.',
        url: 'https://time.com/4110095/tech-ipos/',
      },
      {
        company: 'Perot Systems',
        investor: 'Dell',
        amount: '$3.9 billion',
        detail: 'Announced cash acquisition of the IT services company in 2009.',
        url: 'https://www.computerworld.com/article/1558405/update-dell-agrees-to-buy-perot-systems-for-3-9b.html',
      },
    ],
    photo: {
      file: 'Michael_Dell,_square_crop.jpg',
      author: 'Joi Ito',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
      width: 480,
      height: 480,
    },
  },
  {
    slug: 'masayoshi-son',
    name: 'Masayoshi Son',
    market: 'Japan',
    industry: 'Technology investment and telecom',
    industrySlugs: ['information-technology'],
    description: 'Son founded SoftBank Group, which grew from a software distribution business into a telecom and technology investment group. SoftBank used Vision Fund 2 to make a follow-on investment in OpenAI.',
    netWorth: '$51.5 billion',
    deals: [
      {
        company: 'OpenAI',
        investor: 'SoftBank Vision Fund 2',
        amount: '$30 billion',
        detail: 'Follow-on investment completed across three installments in 2026.',
        url: 'https://group.softbank/en/news/press/20261001',
      },
      {
        company: 'Ampere Computing',
        investor: 'SoftBank Group',
        amount: '$6.5 billion',
        detail: 'Announced cash price for the semiconductor company in 2025.',
        url: 'https://group.softbank/en/news/press/20250320',
      },
    ],
    photo: {
      file: 'Masayoshi_Son_(P066533-522034,_cropped).jpg',
      author: 'European Communities, 2025 / EC Audiovisual Service',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      width: 667,
      height: 880,
    },
  },
  {
    slug: 'andrew-forrest',
    name: 'Andrew Forrest',
    market: 'Australia',
    industry: 'Mining and industrial equipment',
    industrySlugs: ['manufacturing-industrial'],
    description: 'Forrest founded Fortescue, an Australian iron ore producer. Two of its industrial deals show how a mining operator can expand into battery engineering and work with equipment suppliers to change how its fleet is powered.',
    netWorth: '$20.3 billion with family',
    deals: [
      {
        company: 'Williams Advanced Engineering',
        investor: 'Fortescue',
        amount: '£164 million',
        detail: 'Announced price of the battery and engineering business bought in 2022.',
        url: 'https://www.proactiveinvestors.co.uk/companies/news/971979/fortescue-metals-says-it-will-buy-williams-formula-one-battery-company-971979.html',
      },
      {
        company: 'Liebherr',
        investor: 'Fortescue and Liebherr',
        amount: 'US$2.8 billion',
        detail: 'Total value of the 2024 partnership for electric mining equipment and associated systems.',
        url: 'https://www.fortescue.com/en/articles/fortescue-signs-us-28-billion-green-equipment-partnership-with-liebherr',
      },
    ],
    photo: {
      file: 'NYCW_2025_-_Andrew_Forrest_02_(cropped).jpg',
      author: 'Xuthoria',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      width: 790,
      height: 880,
    },
  },
  {
    slug: 'jorge-paulo-lemann',
    name: 'Jorge Paulo Lemann',
    market: 'Brazil',
    industry: 'Packaged food and consumer brands',
    industrySlugs: ['fmcg-consumer-goods', 'retail-commerce', 'business-strategy'],
    description: 'Lemann co-founded 3G Capital. Two of the firm’s deals show different ways to build a consumer business through acquisitions: a packaged food company with broad grocery distribution and a footwear business that sells globally.',
    netWorth: '$19.8 billion with family',
    deals: [
      {
        company: 'H.J. Heinz',
        investor: '3G Capital and Berkshire Hathaway',
        amount: 'US$28 billion',
        detail: '2013 acquisition value including assumed Heinz debt.',
        url: 'https://www.berkshirehathaway.com/news/feb1413.pdf',
      },
      {
        company: 'Skechers',
        investor: '3G Capital',
        amount: 'US$9.4 billion',
        detail: 'Reported value of the 2025 agreement to take the footwear company private.',
        url: 'https://economia.uol.com.br/noticias/reuters/2025/05/05/3g-capital-faz-acordo-de-us94-bi-para-comprar-norte-americana-skechers.htm',
      },
    ],
    photo: {
      file: 'Jorge_Paulo_Lemann.png',
      author: 'Fundação Estudar',
      license: 'CC BY 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
      width: 420,
      height: 604,
    },
  },
  {
    slug: 'michael-milken',
    name: 'Michael Milken',
    market: 'United States',
    industry: 'Education and early learning',
    industrySlugs: ['education'],
    description: 'Milken co-founded Knowledge Universe with Lowell Milken and Larry Ellison. Its early learning business expanded into child care and preschool services through the acquisition of KinderCare.',
    netWorth: '$7.5 billion',
    wealthSourceUrl: 'https://www.forbes.com/profile/michael-milken/',
    deals: [
      {
        company: 'Knowledge Universe',
        investor: 'Michael Milken, Lowell Milken and Larry Ellison',
        amount: 'US$500 million',
        detail: 'Reported joint founding investment in the education and training group in 1996.',
        url: 'https://www.edweek.org/leadership/education-firm-charts-growth-of-its-universe/1999/08',
      },
      {
        company: 'KinderCare Learning Centers',
        investor: 'Knowledge Learning Corporation',
        amount: 'About US$1 billion',
        detail: 'Early education acquisition announced in 2004, including assumed debt.',
        url: 'https://www.latimes.com/archives/la-xpm-2004-nov-09-fi-milken9-story.html',
      },
    ],
    photo: {
      file: 'Announcement_of_Recipient_of_$25,000_Milken_National_Educator_Award_(cropped).jpg',
      author: 'Maryland GovPics',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
      width: 444,
      height: 602,
    },
  },
  {
    slug: 'rodolphe-saade',
    name: 'Rodolphe Saadé',
    market: 'France',
    industry: 'Shipping, freight and distribution',
    industrySlugs: ['logistics-distribution'],
    description: 'Saadé leads CMA CGM, a shipping and logistics group based in Marseille. The group expanded from ocean freight into services that help companies store, ship and process returns for online orders.',
    netWorth: '$7.9 billion',
    wealthSourceUrl: 'https://www.forbes.com/profile/rodolphe-saade/',
    deals: [
      {
        company: 'Bolloré Logistics',
        investor: 'CMA CGM',
        amount: '€4.85 billion',
        detail: 'Published purchase price of the freight forwarding business in 2024, based on estimated debt and cash at closing.',
        url: 'https://www.bollore.com/wp-content/uploads/2024/02/2024-02-29-cp-conjoint-bse-cma-gb.pdf',
      },
      {
        company: 'Ingram Micro Commerce & Lifecycle Services',
        investor: 'CMA CGM',
        amount: 'US$2.9 billion',
        detail: 'Reported purchase price for most of the e-commerce logistics business in 2022.',
        url: 'https://www.cmacgm-group.com/en/news-media/second-quarter-2022-financial-results-accelerated-strategic-development-driven-groups',
      },
    ],
    photo: {
      file: 'Rodolphe_Saadé_2025_(cropped).jpg',
      author: 'Theo Giacometti / European Commission',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      width: 586,
      height: 880,
    },
  },
  {
    slug: 'stephen-schwarzman',
    name: 'Stephen Schwarzman',
    market: 'United States',
    industry: 'Private equity, infrastructure and property',
    industrySlugs: ['investment-real-estate', 'business-strategy'],
    description: 'Schwarzman co-founded Blackstone, an investment manager with real estate, private equity and infrastructure funds. Its Tricon and AirTrunk deals cover two distinct property markets: rental housing and data centers.',
    netWorth: '$38.3 billion',
    deals: [
      {
        company: 'Tricon Residential',
        investor: 'Blackstone Real Estate Partners and BREIT',
        amount: 'US$3.5 billion',
        detail: 'Equity transaction value when the rental housing company went private in 2024.',
        url: 'https://www.blackstone.com/news/press/blackstone-real-estate-completes-privatization-of-tricon/',
      },
      {
        company: 'AirTrunk',
        investor: 'Blackstone funds and CPP Investments',
        amount: 'Over A$24 billion',
        detail: 'Implied enterprise value announced in 2024, including capital spending for committed data center projects.',
        url: 'https://www.blackstone.com/news/press/blackstone-announces-agreement-to-acquire-airtrunk-in-a-a24b-transaction/',
      },
    ],
    photo: {
      file: 'StephenSchwarzman-2.jpg',
      author: 'Remy Steinegger / World Economic Forum, crop by Crocodile2020',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      width: 620,
      height: 880,
    },
  },
];
