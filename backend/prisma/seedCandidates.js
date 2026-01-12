const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

// Sample candidate data
const candidates = [
  {
    firstName: 'Alex',
    lastName: 'Chen',
    email: 'alex.chen@example.com',
    experienceLevel: 'SENIOR',
    positionType: 'FULLTIME',
    workMode: 'HYBRID',
    preferredLocation: 'Boston, MA',
    resumeText: `Alex Chen - Senior Robotics Engineer

Skills: ROS, ROS2, Python, C++, SLAM, Computer Vision, Motion Planning, Path Planning
Experience: 8 years in robotics and autonomous systems
- Led development of autonomous mobile robot navigation system using ROS2 and SLAM
- Implemented real-time object detection using OpenCV and deep learning
- Designed motion planning algorithms for industrial manipulators
- Experience with sensor fusion, LiDAR, cameras, and IMU integration
Education: PhD in Robotics, MIT`,
  },
  {
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sarah.johnson@example.com',
    experienceLevel: 'MID',
    positionType: 'FULLTIME',
    workMode: 'ONSITE',
    preferredLocation: 'San Francisco, CA',
    resumeText: `Sarah Johnson - Robotics Software Engineer

Skills: Python, C++, ROS, Machine Learning, TensorFlow, PyTorch, Reinforcement Learning
Experience: 5 years in robotics software development
- Developed perception systems for autonomous vehicles
- Built reinforcement learning models for robot manipulation tasks
- Implemented sensor calibration and data processing pipelines
- Contributed to open-source robotics projects
Education: MS in Computer Science, Stanford University`,
  },
  {
    firstName: 'Michael',
    lastName: 'Rodriguez',
    email: 'michael.rodriguez@example.com',
    experienceLevel: 'ENTRY',
    positionType: 'INTERNSHIP',
    workMode: 'REMOTE',
    preferredLocation: 'Austin, TX',
    resumeText: `Michael Rodriguez - Robotics Engineering Student

Skills: Python, Arduino, Raspberry Pi, Basic ROS, SolidWorks, 3D Printing
Experience: 2 years academic projects and internships
- Built autonomous line-following robot for university competition
- Designed and 3D printed custom robot chassis
- Programmed Arduino-based robotic arm
- Completed coursework in control systems and mechatronics
Education: BS in Mechanical Engineering (in progress), UT Austin`,
  },
  {
    firstName: 'Emily',
    lastName: 'Wang',
    email: 'emily.wang@example.com',
    experienceLevel: 'SENIOR',
    positionType: 'FULLTIME',
    workMode: 'ONSITE',
    preferredLocation: 'Seattle, WA',
    resumeText: `Emily Wang - Principal Robotics Architect

Skills: System Architecture, ROS2, C++, Rust, Real-time Systems, Safety-Critical Software
Experience: 12 years in robotics and autonomous systems
- Architected software platform for surgical robotics company
- Led team of 15 engineers developing autonomous drone systems
- Expert in safety-critical software development (ISO 26262, IEC 62304)
- Published researcher in human-robot interaction
Education: PhD in Electrical Engineering, Carnegie Mellon University`,
  },
  {
    firstName: 'David',
    lastName: 'Kim',
    email: 'david.kim@example.com',
    experienceLevel: 'MID',
    positionType: 'FULLTIME',
    workMode: 'HYBRID',
    preferredLocation: 'Boston, MA',
    resumeText: `David Kim - Computer Vision Engineer

Skills: OpenCV, Deep Learning, CNN, YOLO, Python, C++, CUDA, Point Cloud Processing
Experience: 4 years in computer vision for robotics
- Developed 3D object detection system for warehouse robots
- Implemented real-time semantic segmentation for autonomous navigation
- Built LiDAR-camera fusion pipeline for perception system
- Experience with edge deployment and optimization
Education: MS in Computer Vision, Georgia Tech`,
  },
  {
    firstName: 'Jessica',
    lastName: 'Martinez',
    email: 'jessica.martinez@example.com',
    experienceLevel: 'ENTRY',
    positionType: 'FULLTIME',
    workMode: 'ONSITE',
    preferredLocation: 'Pittsburgh, PA',
    resumeText: `Jessica Martinez - Junior Robotics Engineer

Skills: ROS, Python, C++, Gazebo, Linux, Git, Basic ML
Experience: 1 year plus academic projects
- Research assistant in university robotics lab
- Developed simulation environments in Gazebo
- Implemented basic SLAM algorithms
- Senior project: Autonomous delivery robot
Education: BS in Robotics Engineering, WPI`,
  },
  {
    firstName: 'James',
    lastName: 'Thompson',
    email: 'james.thompson@example.com',
    experienceLevel: 'SENIOR',
    positionType: 'FULLTIME',
    workMode: 'REMOTE',
    preferredLocation: 'Denver, CO',
    resumeText: `James Thompson - Robotics Control Systems Engineer

Skills: Control Theory, MATLAB, Simulink, C++, Python, Model Predictive Control, PID
Experience: 10 years in control systems for robotics
- Designed control systems for industrial robot arms
- Implemented MPC controllers for quadruped robots
- Expert in system identification and state estimation
- Led controls team at major robotics startup
Education: PhD in Control Systems, UC Berkeley`,
  },
  {
    firstName: 'Amanda',
    lastName: 'Lee',
    email: 'amanda.lee@example.com',
    experienceLevel: 'MID',
    positionType: 'FULLTIME',
    workMode: 'HYBRID',
    preferredLocation: 'New York, NY',
    resumeText: `Amanda Lee - Robotics Product Manager

Skills: Product Management, Agile, Technical Leadership, ROS (basic), Market Analysis
Experience: 6 years in robotics product development
- Launched 3 successful robotics products to market
- Managed cross-functional teams of 20+ engineers
- Background in mechanical engineering
- Experience with FDA regulatory process for medical robots
Education: MBA, Harvard Business School; BS Mechanical Engineering, Cornell`,
  },
  {
    firstName: 'Ryan',
    lastName: 'Patel',
    email: 'ryan.patel@example.com',
    experienceLevel: 'ENTRY',
    positionType: 'INTERNSHIP',
    workMode: 'ONSITE',
    preferredLocation: 'Boston, MA',
    resumeText: `Ryan Patel - Robotics Engineering Intern

Skills: Python, ROS basics, Arduino, CAD, MATLAB, Embedded Systems
Experience: Academic projects and 1 summer internship
- Internship at robotics startup working on perception
- Built maze-solving robot for robotics competition
- Course projects in dynamics and control
- Member of university robotics club
Education: BS in Electrical Engineering (in progress), Northeastern University`,
  },
  {
    firstName: 'Nicole',
    lastName: 'Brown',
    email: 'nicole.brown@example.com',
    experienceLevel: 'MID',
    positionType: 'FULLTIME',
    workMode: 'ONSITE',
    preferredLocation: 'Los Angeles, CA',
    resumeText: `Nicole Brown - Motion Planning Engineer

Skills: Motion Planning, Path Planning, RRT, A*, C++, Python, Optimization, OMPL
Experience: 5 years in motion planning for autonomous systems
- Developed motion planning stack for autonomous vehicles
- Implemented sampling-based planners for manipulation
- Expert in trajectory optimization
- Published papers on multi-robot coordination
Education: MS in Robotics, University of Michigan`,
  },
  {
    firstName: 'Kevin',
    lastName: 'Nguyen',
    email: 'kevin.nguyen@example.com',
    experienceLevel: 'SENIOR',
    positionType: 'FULLTIME',
    workMode: 'HYBRID',
    preferredLocation: 'San Jose, CA',
    resumeText: `Kevin Nguyen - Embedded Systems Architect

Skills: Embedded C/C++, RTOS, ARM, FPGA, Hardware-Software Integration, Safety Systems
Experience: 9 years in embedded systems for robotics
- Designed real-time control systems for humanoid robots
- Led embedded team at major robotics company
- Expert in functional safety (ISO 13849)
- Patent holder for low-latency sensor interfaces
Education: MS in Embedded Systems, ETH Zurich`,
  },
  {
    firstName: 'Lauren',
    lastName: 'Davis',
    email: 'lauren.davis@example.com',
    experienceLevel: 'ENTRY',
    positionType: 'FULLTIME',
    workMode: 'REMOTE',
    preferredLocation: 'Chicago, IL',
    resumeText: `Lauren Davis - Junior ML Engineer (Robotics)

Skills: Python, TensorFlow, PyTorch, Computer Vision, NLP, Deep Learning, ROS
Experience: 1 year plus academic research
- Research in robot learning from demonstration
- Implemented imitation learning algorithms
- Built computer vision models for object recognition
- Strong mathematical background
Education: MS in Machine Learning, UIUC`,
  },
  {
    firstName: 'Christopher',
    lastName: 'Wilson',
    email: 'chris.wilson@example.com',
    experienceLevel: 'MID',
    positionType: 'FULLTIME',
    workMode: 'ONSITE',
    preferredLocation: 'Detroit, MI',
    resumeText: `Christopher Wilson - Mechatronics Engineer

Skills: Mechanical Design, Electronics, Embedded Systems, SolidWorks, PCB Design, C++
Experience: 6 years in mechatronics and robotics
- Designed actuator systems for industrial robots
- Built custom electronics for sensor integration
- Experience with robot gripper and end-effector design
- Background in automotive robotics
Education: MS in Mechatronics, University of Michigan`,
  },
  {
    firstName: 'Stephanie',
    lastName: 'Garcia',
    email: 'stephanie.garcia@example.com',
    experienceLevel: 'MID',
    positionType: 'FULLTIME',
    workMode: 'HYBRID',
    preferredLocation: 'Austin, TX',
    resumeText: `Stephanie Garcia - Robotics Simulation Engineer

Skills: Gazebo, Unity, Isaac Sim, Python, C++, Physics Simulation, Digital Twin
Experience: 4 years in robotics simulation
- Built high-fidelity simulations for robot testing
- Developed digital twin systems for manufacturing
- Created synthetic data generation pipelines
- Experience with sim-to-real transfer
Education: MS in Computer Science, UT Austin`,
  },
  {
    firstName: 'Brandon',
    lastName: 'Taylor',
    email: 'brandon.taylor@example.com',
    experienceLevel: 'ENTRY',
    positionType: 'INTERNSHIP',
    workMode: 'HYBRID',
    preferredLocation: 'Seattle, WA',
    resumeText: `Brandon Taylor - Robotics Software Intern

Skills: Python, ROS, Linux, Git, Basic C++, Agile
Experience: Academic projects and part-time work
- Part-time work at university robotics lab
- Built ROS nodes for robot teleoperation
- Coursework in algorithms and data structures
- Eager to learn and grow in robotics
Education: BS in Computer Science (in progress), University of Washington`,
  },
  {
    firstName: 'Michelle',
    lastName: 'Anderson',
    email: 'michelle.anderson@example.com',
    experienceLevel: 'SENIOR',
    positionType: 'FULLTIME',
    workMode: 'ONSITE',
    preferredLocation: 'Boston, MA',
    resumeText: `Michelle Anderson - Director of Robotics Engineering

Skills: Technical Leadership, System Architecture, ROS2, Strategic Planning, Team Building
Experience: 15 years in robotics, 7 years in leadership
- VP of Engineering at Series B robotics startup
- Built and led engineering teams of 50+
- Shipped multiple commercial robotics products
- Board advisor for robotics startups
Education: PhD in Robotics, CMU; MBA, MIT Sloan`,
  },
  {
    firstName: 'Daniel',
    lastName: 'Moore',
    email: 'daniel.moore@example.com',
    experienceLevel: 'MID',
    positionType: 'FULLTIME',
    workMode: 'REMOTE',
    preferredLocation: 'Portland, OR',
    resumeText: `Daniel Moore - Localization and Mapping Engineer

Skills: SLAM, Visual SLAM, LiDAR SLAM, C++, Python, Factor Graphs, Optimization
Experience: 5 years in localization and mapping
- Developed SLAM systems for indoor robots
- Expert in visual-inertial odometry
- Implemented loop closure detection algorithms
- Open source contributor to GTSAM
Education: MS in Robotics, ETH Zurich`,
  },
  {
    firstName: 'Rachel',
    lastName: 'White',
    email: 'rachel.white@example.com',
    experienceLevel: 'ENTRY',
    positionType: 'FULLTIME',
    workMode: 'ONSITE',
    preferredLocation: 'Philadelphia, PA',
    resumeText: `Rachel White - Robotics Test Engineer

Skills: Test Automation, Python, Robot Testing, QA, CI/CD, Documentation
Experience: 2 years in robotics testing
- Developed automated test frameworks for robot software
- Created hardware-in-the-loop test systems
- Strong attention to detail and documentation
- Experience with regression testing
Education: BS in Computer Engineering, Penn State`,
  },
];

async function seedCandidates() {
  console.log('Starting candidate seed...');

  // Get all companies for random assignment
  const companies = await prisma.company.findMany();
  if (companies.length === 0) {
    console.error('No companies found. Please run the company seed first.');
    process.exit(1);
  }

  const uploadsDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  for (const candidate of candidates) {
    const password = await bcrypt.hash('candidate123', 10);

    // Select 1-5 random companies for this candidate
    const numCompanies = Math.floor(Math.random() * 5) + 1;
    const shuffledCompanies = [...companies].sort(() => Math.random() - 0.5);
    const selectedCompanies = shuffledCompanies.slice(0, numCompanies);

    // Create a simple text file as "resume" (in production this would be a PDF)
    const resumeFileName = `resume-${Date.now()}-${Math.random().toString(36).substring(7)}.txt`;
    const resumePath = path.join(uploadsDir, resumeFileName);
    fs.writeFileSync(resumePath, candidate.resumeText);

    try {
      await prisma.user.upsert({
        where: { email: candidate.email },
        update: {},
        create: {
          email: candidate.email,
          password,
          userType: 'CANDIDATE',
          candidateProfile: {
            create: {
              firstName: candidate.firstName,
              lastName: candidate.lastName,
              experienceLevel: candidate.experienceLevel,
              positionType: candidate.positionType,
              workMode: candidate.workMode,
              preferredLocation: candidate.preferredLocation,
              resumeFilePath: resumePath,
              resumeOriginalName: `${candidate.firstName}_${candidate.lastName}_Resume.pdf`,
              resumeExtractedText: candidate.resumeText,
              resumeUploadedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Random date in last 30 days
              preferredCompanies: {
                create: selectedCompanies.map((company) => ({
                  companyId: company.id,
                })),
              },
            },
          },
        },
      });
      console.log(`Created candidate: ${candidate.firstName} ${candidate.lastName} (interested in ${selectedCompanies.map(c => c.name).join(', ')})`);
    } catch (error) {
      console.error(`Error creating candidate ${candidate.firstName} ${candidate.lastName}:`, error.message);
    }
  }

  console.log(`\nCandidate seed completed. Created ${candidates.length} candidates.`);
  console.log('\nTest login credentials:');
  console.log('Email: alex.chen@example.com');
  console.log('Password: candidate123');
}

seedCandidates()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
