interface SampleVenture {
  name: string;
  initials: string;
  amountUsdMillions: number;
  round: string;
  year: number;
  location: string;
  state: string;
  status: string;
  description: string;
  milestone: string;
}

interface SamplePortfolioGroup {
  id: string;
  title: string;
  description: string;
  ventures: SampleVenture[];
}

export const samplePortfolio: SamplePortfolioGroup[] = [
  {
    id: 'industrial',
    title: 'Manufacturing & logistics',
    description: 'Tools for producing goods, maintaining equipment, and moving stock.',
    ventures: [
      {
        name: 'ForgeCurrent Systems',
        initials: 'FS',
        amountUsdMillions: 2.4,
        round: 'Seed',
        year: 2024,
        location: 'Pune, Maharashtra',
        state: 'Maharashtra',
        status: 'Pilot stage',
        description: 'Builds clip-on sensors that help small factories catch equipment problems before a production line stops.',
        milestone: 'Compare unplanned downtime before and after a pilot on two production lines.',
      },
      {
        name: 'RouteWeft Logistics',
        initials: 'RW',
        amountUsdMillions: 1.8,
        round: 'Seed',
        year: 2025,
        location: 'Coimbatore, Tamil Nadu',
        state: 'Tamil Nadu',
        status: 'Follow-on review',
        description: 'Helps distributors combine shipments and spot orders at risk of missing their delivery window.',
        milestone: 'Measure delivery reliability and vehicle utilization on two regional routes.',
      },
    ],
  },
  {
    id: 'consumer',
    title: 'Consumer goods & retail',
    description: 'Businesses working on packaging, retail operations, and availability.',
    ventures: [
      {
        name: 'CirraPack Goods',
        initials: 'CG',
        amountUsdMillions: 3.1,
        round: 'Series A',
        year: 2025,
        location: 'Ahmedabad, Gujarat',
        state: 'Gujarat',
        status: 'Follow-on review',
        description: 'Supplies refillable packaging and a returns process for independent personal care brands.',
        milestone: 'Track packaging return rates and cost per refill in a small store trial.',
      },
      {
        name: 'ShelfHarbor Retail',
        initials: 'SH',
        amountUsdMillions: 2.2,
        round: 'Seed',
        year: 2024,
        location: 'Madurai, Tamil Nadu',
        state: 'Tamil Nadu',
        status: 'Pilot stage',
        description: 'Gives neighborhood retailers a simple way to identify stock gaps using existing sales data.',
        milestone: 'Check whether weekly reorder suggestions reduce stockouts without raising surplus stock.',
      },
    ],
  },
  {
    id: 'technology',
    title: 'Technology & education',
    description: 'Software for workplace learning and routine administrative work.',
    ventures: [
      {
        name: 'Bridgeleaf Learning',
        initials: 'BL',
        amountUsdMillions: 1.2,
        round: 'Pre-seed',
        year: 2023,
        location: 'Bengaluru, Karnataka',
        state: 'Karnataka',
        status: 'Pilot stage',
        description: 'Creates short training modules that vocational instructors can adapt for workshops and apprenticeships.',
        milestone: 'Measure course completion and skill retention with two instructor groups.',
      },
      {
        name: 'Clearfield Workflow',
        initials: 'CW',
        amountUsdMillions: 1.3,
        round: 'Pre-seed',
        year: 2022,
        location: 'Chennai, Tamil Nadu',
        state: 'Tamil Nadu',
        status: 'Follow-on review',
        description: 'Helps small teams review supplier documents and route exceptions to the right person.',
        milestone: 'Compare review time and error rates with the existing manual process.',
      },
    ],
  },
];
