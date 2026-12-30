import type { InvestorDeal } from '../../shared/investor-updates.js';

export const wealthSource = 'https://www.forbes.com/lists/india-billionaires/';
export const wealthSnapshotDate = '2026-09-11';

interface InvestorProfile {
  slug: string;
  name: string;
  market: string;
  industry: string;
  industrySlugs: [string, ...string[]];
  description: string;
  netWorth: string;
  deals: [InvestorDeal, InvestorDeal];
  photo: {
    sourceUrl: string;
    author: string;
    license?: { label: string; url: string };
    width: number;
    height: number;
  };
}

export const investorProfiles: InvestorProfile[] = [
  {
    slug: 'venu-srinivasan',
    name: 'Venu Srinivasan',
    market: 'Chennai, Tamil Nadu',
    industry: 'Automotive manufacturing and mobility',
    industrySlugs: ['manufacturing-industrial', 'retail-commerce'],
    description: 'Srinivasan helped build TVS Motor into a major maker of motorcycles, scooters and three-wheelers. The Chennai-based company has proposed expanding its investment in Tamil Nadu and has acquired control of a Coimbatore business that sells refurbished two-wheelers.',
    netWorth: '$7.2 billion',
    deals: [
      {
        company: 'Tamil Nadu investment plan',
        investor: 'TVS Motor Company',
        amount: '₹2,000 crore proposed',
        detail: 'TVS proposed investing this amount over four years under a non-binding agreement signed with Tamil Nadu in November 2026.',
        url: 'https://nsearchives.nseindia.com/corporate/TVSMOTOR_25112026133731_TVSM_SE_Intimation_-_MOU_with_TN_GovtSD.pdf',
      },
      {
        company: 'DriveX Mobility',
        investor: 'TVS Motor Company',
        amount: '₹97.78 crore',
        detail: 'Reported price for an additional 39.11% stake in the Coimbatore company in December 2024. The purchase raised TVS’s holding to 87.38%.',
        url: 'https://www.indiainfoline.com/news/business/tvs-motor-expands-stake-in-drivex-to-87-38',
      },
    ],
    photo: {
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Venu_Srinivasan.jpg',
      author: 'Matthew Jordaan / World Economic Forum',
      license: { label: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0/' },
      width: 702,
      height: 850,
    },
  },
  {
    slug: 'sridhar-vembu',
    name: 'Sridhar Vembu',
    market: 'Tenkasi, Tamil Nadu',
    industry: 'Business software, robotics and aerospace',
    industrySlugs: ['information-technology', 'manufacturing-industrial'],
    description: 'Vembu co-founded Zoho and became its chief scientist in 2025. He is based in Tenkasi. Zoho builds cloud software for businesses and has backed Indian startups in robotics and drone technology.',
    netWorth: '$5.8 billion with siblings',
    deals: [
      {
        company: 'Genrobotics',
        investor: 'Zoho Corporation',
        amount: '₹20 crore',
        detail: 'Investment announced in 2022 in a robotics company developing equipment for hazardous work, including sewer cleaning.',
        url: 'https://www.business-standard.com/article/companies/chennai-based-global-tech-company-zoho-corp-invests-rs-20-cr-in-genrobotics-122052500231_1.html',
      },
      {
        company: 'Yali Aerospace',
        investor: 'Zoho Corporation',
        amount: 'Amount undisclosed',
        detail: 'Zoho backed the Thanjavur startup in 2024 as it developed drones for medical deliveries.',
        url: 'https://inc42.com/buzz/drone-startup-yali-aerospace-bags-funding-from-zoho-to-deliver-medical-commodities/',
      },
    ],
    photo: {
      sourceUrl: 'https://www.manageengine.com/in/news/media-kit.html',
      author: 'ManageEngine media kit',
      width: 244,
      height: 271,
    },
  },
  {
    slug: 'shiv-nadar',
    name: 'Shiv Nadar',
    market: 'Tamil Nadu roots',
    industry: 'IT services and semiconductors',
    industrySlugs: ['information-technology', 'manufacturing-industrial'],
    description: 'Nadar studied electrical engineering in Coimbatore before co-founding HCL. HCLTech added chip design capabilities through Sankalp Semiconductor, and HCL Group later partnered with Foxconn to build a chip assembly and testing facility in India.',
    netWorth: '$27.4 billion',
    deals: [
      {
        company: 'Sankalp Semiconductor',
        investor: 'HCL Technologies',
        amount: '₹180 crore',
        detail: 'Consideration announced in 2019 for a 100% stake in the Indian chip design services company.',
        url: 'https://www.hcltech.com/sites/default/files/documents/inline-migration/release09sep2019.pdf#page=4',
      },
      {
        company: 'India Chip, Jewar',
        investor: 'HCL Group and Foxconn joint venture',
        amount: '₹3,700 crore earmarked',
        detail: 'The venture announced this planned investment in a semiconductor assembly and testing facility in Uttar Pradesh in 2026.',
        url: 'https://hcl.com/media_management/honble-prime-minister-of-india-shri-narendra-modi-lays-the-foundation-stone-for-india-chip-pvt-ltd-in-jewar/',
      },
    ],
    photo: {
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Shiv_Nadar,_Founder,_HCL_and_Chairman,_HCL_Technologies,_with_Sir_Richard_Stagg,_British_High_Commissioner_to_India_12_October_2009.jpg',
      author: 'British High Commission, New Delhi',
      license: { label: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0/' },
      width: 692,
      height: 850,
    },
  },
  {
    slug: 'gautam-adani',
    name: 'Gautam Adani',
    market: 'Ahmedabad, Gujarat',
    industry: 'Infrastructure, ports and construction materials',
    industrySlugs: ['logistics-distribution', 'manufacturing-industrial'],
    description: 'Adani founded the Ahmedabad-based Adani Group, which operates in ports, logistics, energy and building materials. Its purchases of established Indian cement businesses expanded the group into construction materials.',
    netWorth: '$112.7 billion with family',
    deals: [
      {
        company: 'Ambuja Cements and ACC',
        investor: 'Adani family via Endeavour Trade and Investment',
        amount: '$6.5 billion',
        detail: 'Aggregate value of the Holcim stake and open-offer consideration disclosed when the acquisition closed in 2022.',
        url: 'https://www.adani.com/newsroom/media-releases/adani-becomes-indias-second-largest-cement-player',
      },
      {
        company: 'Orient Cement',
        investor: 'Ambuja Cements',
        amount: '₹8,100 crore equity value',
        detail: 'Equity valuation cited by Ambuja when it signed a binding agreement to acquire a stake in the Indian cement maker in 2024.',
        url: 'https://www.adani.com/newsroom/media-releases/adani-acquires-orient-cement-at-inr-8100-crore-equity-value',
      },
    ],
    photo: {
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gautam_Adani.jpg',
      author: 'Gautam Adani',
      license: { label: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/' },
      width: 392,
      height: 525,
    },
  },
  {
    slug: 'mukesh-ambani',
    name: 'Mukesh Ambani',
    market: 'Mumbai, Maharashtra',
    industry: 'Energy, telecom and consumer goods',
    industrySlugs: ['manufacturing-industrial', 'retail-commerce', 'fmcg-consumer-goods'],
    description: 'Ambani chairs Reliance Industries, whose businesses span energy, telecommunications and retail. Its investments in Lotus Chocolate and the Indian media venture with Disney show how it expanded into packaged foods and digital entertainment.',
    netWorth: '$86.3 billion',
    deals: [
      {
        company: 'Lotus Chocolate Company',
        investor: 'Reliance Consumer Products',
        amount: '₹74 crore',
        detail: 'Consideration for the 51% controlling stake completed in May 2023.',
        url: 'https://www.ril.com/sites/default/files/2023-05/Media-Release-RCPL-Lotus-Closure-25052023.pdf',
      },
      {
        company: 'Reliance–Disney India joint venture',
        investor: 'Reliance Industries',
        amount: '₹11,500 crore',
        detail: 'Investment Reliance agreed to make at closing to fund growth of the Indian media venture announced in February 2024.',
        url: 'https://thewaltdisneycompany.com/news/disney-reliance-joint-venture/',
      },
    ],
    photo: {
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Flickr_-_World_Economic_Forum_-_Ambani.jpg',
      author: 'World Economic Forum',
      license: { label: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0/' },
      width: 800,
      height: 533,
    },
  },
];
