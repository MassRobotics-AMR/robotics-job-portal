const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// MassRobotics Resident Startups
const massRoboticsCompanies = [
  'Able Innovations',
  'Activ Surgical',
  'ACUMINO',
  'AirShare',
  'Algorized',
  'Apparel Robotics Corporation',
  'Ascend Robotics',
  'ATDev',
  'Aura Intelligent Systems',
  'Ava Robotics',
  'BIR Tech',
  'Black-I Robotics',
  'Bobbin Embedded',
  'Brecourt Solutions',
  'Bridge Appliances',
  'Canvair',
  'Censys Technologies',
  'Cerulion',
  'Cleo',
  'Cobionix',
  'Code Metal',
  'Cogniteam',
  'Collabots',
  'COR-Platform',
  'CRABI Robotics',
  'Dusty Robotics',
  'Endox',
  'Flexxbotics',
  'Gaia AI',
  'Glidance',
  'GreenSight',
  'Haply Robotics',
  'Hathaway Robotics',
  'Haystack Ag',
  'Human-Robotix',
  'Humanoid',
  'HyperVend',
  'International Fabric Machines',
  'IntuitiveMotion AI Inc.',
  'iSPARK SRL',
  'Kraken Robotics',
  'LabyrinthAI',
  'LMI Technologies',
  'Luminous',
  'Maglev Aero',
  'Maniro Inc.',
  'Mapless AI',
  'Mente',
  'ModalAI',
  'MVP Robotics',
  'Nexobot',
  'NeXtera',
  'Nexterity',
  'Oligo',
  'Onyx Robotics',
  'Ori',
  'PeKe Labs',
  'Pison Technology',
  'Prosperous Robotics',
  'PSYONIC',
  'Radmantis',
  'Ras Labs',
  'RayLife',
  'RealBotics',
  'Realtime Robotics',
  'ReviMo',
  'Revolute Robotics',
  'Rhoman Aerospace',
  'Rowbot Systems',
  'Scalable Robotics',
  'sereact',
  'Simpl Automation',
  'Spiral Technology',
  'Super Robotics',
  'Synthium',
  'Tatum Robotics',
  'Tennibot',
  'Thinking Robots',
  'Tombot',
  'TP7 AI Robotics',
  'Tutor Intelligence',
  'Ubiros',
  'untill',
  'URBX',
  'Whelix',
  'WiBotic',
  'Yard',
  'Zordi',
  'ZuluSolar',
];

async function main() {
  console.log('Starting seed...');

  // Create company accounts for each MassRobotics company
  for (const companyName of massRoboticsCompanies) {
    const email = `${companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}@company.robotics-portal.com`;
    const password = await bcrypt.hash('company123', 10);

    try {
      await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          email,
          password,
          userType: 'COMPANY',
          company: {
            create: {
              name: companyName,
              description: `${companyName} - MassRobotics Resident Startup`,
            },
          },
        },
      });
      console.log(`Created company: ${companyName}`);
    } catch (error) {
      console.error(`Error creating company ${companyName}:`, error.message);
    }
  }

  console.log(`Seed completed. Created ${massRoboticsCompanies.length} companies.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
