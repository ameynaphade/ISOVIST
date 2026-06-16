import { Module } from './types';

export const MODULES: Module[] = [
  {
    id: 'vernacular-architecture',
    title: 'Vernacular Architecture',
    description: 'Exploring traditional building methods and local materials that respond to regional climates and cultures.',
    category: 'Theory',
    level: 'Under Graduate',
    sdgs: [11, 12, 13],
    duration: '36 Hours',
    difficulty: 'Beginner',
    image: 'https://drive.google.com/thumbnail?id=1ul3lMt0GfSUNIiJmIg2hHEkQdi6bYdHQ&sz=w800',
    hoverImage: 'https://drive.google.com/uc?id=1ul3lMt0GfSUNIiJmIg2hHEkQdi6bYdHQ',
    content: [
      '15 Sessions (120 mins each)',
      '3 Sessions for Assignments & Quizzes',
      'Principles of Regional Design',
      'Local Material Sourcing',
      'Climate Adaptation Techniques'
    ],
    sessions: [
      {
        id: 'va-s1',
        title: 'Session 1: Introduction to Vernacular Architecture',
        description: 'Defining vernacular architecture and its significance in contemporary sustainable design.',
        icon: 'BookOpen',
        topics: [
          'Definition and Scope of Vernacular Architecture',
          'Cultural and Environmental Determinants',
          'Historical Evolution of Local Building Traditions',
          'Vernacular vs. Modern Architecture: A Comparative Study'
        ]
      },
      {
        id: 'va-s2',
        title: 'Session 2: Climate and Built Form',
        description: 'Analyzing how traditional buildings respond to different climatic zones.',
        icon: 'Sun',
        topics: [
          'Hot and Dry Climates: Courtyards and Thick Walls',
          'Warm and Humid Climates: Ventilation and Elevated Floors',
          'Cold Climates: Compact Forms and Thermal Mass',
          'Composite Climates: Adaptive Strategies'
        ]
      },
      {
        id: 'va-s3',
        title: 'Session 3: Local Materials and Techniques',
        description: 'Exploring the use of earth, stone, timber, and bamboo in traditional construction.',
        icon: 'Layers',
        topics: [
          'Earth Construction: Adobe, Cob, and Rammed Earth',
          'Stone Masonry: Dry Stone and Lime Mortar',
          'Timber Joinery and Structural Systems',
          'Bamboo as a Sustainable Building Material'
        ]
      },
      {
        id: 'va-s4',
        title: 'Session 4: Case Studies: Asia and Africa',
        description: 'Detailed analysis of vernacular examples from diverse geographical regions.',
        icon: 'Globe',
        topics: [
          'Traditional Dwellings of the Himalayas',
          'Mud Architecture of West Africa',
          'Stilt Houses of Southeast Asia',
          'Courtyard Houses of the Middle East'
        ]
      },
      {
        id: 'va-s5',
        title: 'Session 5: Contemporary Relevance',
        description: 'How vernacular principles are being integrated into modern sustainable architecture.',
        icon: 'Activity',
        topics: [
          'Critical Regionalism',
          'Passive Design Strategies from the Past',
          'Modern Interpretations of Traditional Materials',
          'Sustainability Metrics of Vernacular Buildings'
        ]
      },
      {
        id: 'va-s6',
        title: 'Session 6: Assessment 1',
        description: 'Test your knowledge on Sessions 1-5.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'va-s7',
        title: 'Session 7: Earth Architecture: Advanced Techniques',
        description: 'Deep dive into rammed earth and compressed earth blocks.',
        icon: 'Layers',
        topics: ['Soil Testing', 'Stabilization Methods', 'Formwork Design']
      },
      {
        id: 'va-s8',
        title: 'Session 8: Bamboo Construction: Structural Design',
        description: 'Engineering principles for building with bamboo.',
        icon: 'Zap',
        topics: ['Species Selection', 'Treatment Methods', 'Structural Connections']
      },
      {
        id: 'va-s9',
        title: 'Session 9: Traditional Cooling Systems',
        description: 'Wind towers, jaalis, and evaporative cooling.',
        icon: 'Wind',
        topics: ['Passive Ventilation', 'Natural Shading', 'Thermal Comfort']
      },
      {
        id: 'va-s10',
        title: 'Session 10: Community and Vernacular',
        description: 'The role of community participation in traditional building.',
        icon: 'Users',
        topics: ['Social Aspects', 'Knowledge Transfer', 'Self-build Traditions']
      },
      {
        id: 'va-s11',
        title: 'Session 11: Conservation of Vernacular Heritage',
        description: 'Challenges and strategies for preserving traditional buildings.',
        icon: 'Shield',
        topics: ['Documentation', 'Restoration Techniques', 'Adaptive Reuse']
      },
      {
        id: 'va-s12',
        title: 'Session 12: Assessment 2',
        description: 'Test your knowledge on Sessions 7-11.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'va-s13',
        title: 'Session 13: Future of Vernacular',
        description: 'Scaling up vernacular techniques for urban contexts.',
        icon: 'TrendingUp',
        topics: ['Urban Vernacular', 'Policy Frameworks', 'Industrialization of Bio-materials']
      },
      {
        id: 'va-s14',
        title: 'Session 14: Digital Vernacular',
        description: 'Using computational tools to optimize traditional building methods.',
        icon: 'Cpu',
        topics: ['Parametric Earth Design', 'Robotic Bamboo Fabrication']
      },
      {
        id: 'va-s15',
        title: 'Session 15: Final Assessment',
        description: 'Comprehensive assessment for the module.',
        icon: 'Award',
        topics: ['Final MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      }
    ],
    resources: [
      { name: 'Vernacular Design Guide', url: '#' },
      { name: 'Regional Case Studies', url: '#' }
    ]
  },
  {
    id: 'fenestrations',
    title: 'Fenestrations in Buildings',
    description: 'Advanced study of window placement, glazing types, and shading devices for optimal light and thermal comfort.',
    category: 'Design',
    level: 'Under Graduate',
    sdgs: [7, 11, 13],
    duration: '36 Hours',
    difficulty: 'Intermediate',
    image: 'https://images.unsplash.com/photo-1510074377623-8cf13fb86c08?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '15 Sessions (120 mins each)',
      '3 Sessions for Assignments & Quizzes',
      'Glazing Performance Metrics',
      'Shading Device Design',
      'Daylighting Simulation'
    ],
    sessions: [
      {
        id: 'fe-s1',
        title: 'Session 1: Fundamentals of Fenestration',
        description: 'Introduction to window systems and their role in building performance.',
        icon: 'BookOpen',
        topics: ['History of Windows', 'Functional Requirements', 'Thermal and Visual Comfort']
      },
      {
        id: 'fe-s2',
        title: 'Session 2: Glazing Materials',
        description: 'Types of glass and their properties.',
        icon: 'Layers',
        topics: ['Float Glass', 'Low-E Coatings', 'Triple Glazing', 'Smart Glass']
      },
      {
        id: 'fe-s3',
        title: 'Session 3: Frame Systems',
        description: 'Materials and design of window frames.',
        icon: 'Layout',
        topics: ['Timber Frames', 'Aluminum and Thermal Breaks', 'uPVC and Steel']
      },
      {
        id: 'fe-s4',
        title: 'Session 4: Solar Heat Gain and U-Value',
        description: 'Understanding thermal performance metrics.',
        icon: 'Sun',
        topics: ['SHGC Calculations', 'U-Factor', 'Visible Transmittance']
      },
      {
        id: 'fe-s5',
        title: 'Session 5: Shading Devices',
        description: 'External and internal shading strategies.',
        icon: 'Wind',
        topics: ['Overhangs and Fins', 'Louvers', 'Automated Blinds']
      },
      {
        id: 'fe-s6',
        title: 'Session 6: Assessment 1',
        description: 'Test your knowledge on Sessions 1-5.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'fe-s7',
        title: 'Session 7: Daylighting Design',
        description: 'Optimizing natural light in buildings.',
        icon: 'Sun',
        topics: ['Daylight Factor', 'Useful Daylight Illuminance', 'Glare Control']
      },
      {
        id: 'fe-s8',
        title: 'Session 8: Natural Ventilation through Windows',
        description: 'Window types and airflow patterns.',
        icon: 'Wind',
        topics: ['Cross Ventilation', 'Stack Effect', 'Window Operability']
      },
      {
        id: 'fe-s9',
        title: 'Session 9: Acoustic Performance',
        description: 'Sound insulation through fenestration.',
        icon: 'Activity',
        topics: ['STC Ratings', 'Laminated Glass for Sound', 'Sealing Techniques']
      },
      {
        id: 'fe-s10',
        title: 'Session 10: Installation and Detailing',
        description: 'Best practices for window installation.',
        icon: 'PenTool',
        topics: ['Waterproofing', 'Air Sealing', 'Structural Attachments']
      },
      {
        id: 'fe-s11',
        title: 'Session 11: Advanced Fenestration Systems',
        description: 'Curtain walls and double-skin facades.',
        icon: 'Layers',
        topics: ['Unitized Systems', 'Ventilated Facades', 'BIPV Integration']
      },
      {
        id: 'fe-s12',
        title: 'Session 12: Assessment 2',
        description: 'Test your knowledge on Sessions 7-11.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'fe-s13',
        title: 'Session 13: Simulation and Analysis',
        description: 'Using software to model fenestration performance.',
        icon: 'Cpu',
        topics: ['Radiance/Daysim', 'LBNL Window/Therm', 'EnergyPlus Integration']
      },
      {
        id: 'fe-s14',
        title: 'Session 14: Standards and Codes',
        description: 'Global and local regulations for fenestration.',
        icon: 'Shield',
        topics: ['ECBC/LEED Requirements', 'NFRC Ratings', 'Safety Standards']
      },
      {
        id: 'fe-s15',
        title: 'Session 15: Final Assessment',
        description: 'Comprehensive assessment for the module.',
        icon: 'Award',
        topics: ['Final MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      }
    ],
    resources: [
      { name: 'Fenestration Standards', url: '#' },
      { name: 'Solar Heat Gain Calculator', url: '#' }
    ]
  },
  {
    id: 'cost-effective',
    title: 'Cost Effective Construction',
    description: 'Strategies for reducing construction costs without compromising on structural integrity or sustainability.',
    category: 'Materials',
    level: 'Under Graduate',
    sdgs: [1, 11, 12],
    duration: '36 Hours',
    difficulty: 'Beginner',
    image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '15 Sessions (120 mins each)',
      '3 Sessions for Assignments & Quizzes',
      'Low-cost Foundation Systems',
      'Modular Construction Benefits',
      'Labor Efficiency in Design'
    ],
    sessions: [
      {
        id: 'ce-s1',
        title: 'Session 1: Principles of Cost-Effective Design',
        description: 'Introduction to cost reduction strategies in architecture.',
        icon: 'BookOpen',
        topics: ['Life Cycle Costing', 'Value Engineering', 'Material Efficiency']
      },
      {
        id: 'ce-s2',
        title: 'Session 2: Low-Cost Foundation Systems',
        description: 'Foundations for affordable housing.',
        icon: 'Layers',
        topics: ['Arch Foundation', 'Under-reamed Piles', 'Rubble Trench Foundations']
      },
      {
        id: 'ce-s3',
        title: 'Session 3: Wall Construction Techniques',
        description: 'Reducing costs in walling.',
        icon: 'Layout',
        topics: ['Rat-trap Bond', 'Stabilized Earth Blocks', 'Hollow Concrete Blocks']
      },
      {
        id: 'ce-s4',
        title: 'Session 4: Roofing Systems',
        description: 'Cost-effective roofing solutions.',
        icon: 'Home',
        topics: ['Filler Slabs', 'Micro-concrete Tiles', 'Ferrocement Channels']
      },
      {
        id: 'ce-s5',
        title: 'Session 5: Modular and Prefabricated Systems',
        description: 'Speed and efficiency in construction.',
        icon: 'Cpu',
        topics: ['Precast Components', 'Modular Coordination', 'Standardization']
      },
      {
        id: 'ce-s6',
        title: 'Session 6: Assessment 1',
        description: 'Test your knowledge on Sessions 1-5.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'ce-s7',
        title: 'Session 7: Finishing and Services',
        description: 'Cost reduction in interiors and utilities.',
        icon: 'PenTool',
        topics: ['Exposed Brickwork', 'Low-cost Plumbing', 'Electrical Optimization']
      },
      {
        id: 'ce-s8',
        title: 'Session 8: Labor and Management',
        description: 'Improving productivity on site.',
        icon: 'Users',
        topics: ['Skilled vs Unskilled Labor', 'Site Organization', 'Waste Reduction']
      },
      {
        id: 'ce-s9',
        title: 'Session 9: Alternative Materials for Cost Reduction',
        description: 'Using industrial and agricultural waste.',
        icon: 'Zap',
        topics: ['Fly Ash Bricks', 'Rice Husk Ash', 'Recycled Aggregates']
      },
      {
        id: 'ce-s10',
        title: 'Session 10: Case Studies: Laurie Baker',
        description: 'Learning from the pioneer of cost-effective architecture.',
        icon: 'CheckCircle',
        topics: ['Baker\'s Principles', 'Center for Development Studies', 'Residential Projects']
      },
      {
        id: 'ce-s11',
        title: 'Session 11: Government Housing Schemes',
        description: 'Policies and implementations for mass housing.',
        icon: 'Shield',
        topics: ['PMAY Guidelines', 'HUDCO Standards', 'Slum Redevelopment']
      },
      {
        id: 'ce-s12',
        title: 'Session 12: Assessment 2',
        description: 'Test your knowledge on Sessions 7-11.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'ce-s13',
        title: 'Session 13: Maintenance and Durability',
        description: 'Ensuring long-term performance of low-cost buildings.',
        icon: 'Activity',
        topics: ['Repair Strategies', 'Weatherproofing', 'Longevity of Materials']
      },
      {
        id: 'ce-s14',
        title: 'Session 14: Economic Analysis of Projects',
        description: 'Budgeting and financial planning.',
        icon: 'TrendingUp',
        topics: ['Project Estimation', 'Cost-Benefit Analysis', 'Financing Models']
      },
      {
        id: 'ce-s15',
        title: 'Session 15: Final Assessment',
        description: 'Comprehensive assessment for the module.',
        icon: 'Award',
        topics: ['Final MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      }
    ],
    resources: [
      { name: 'Cost Optimization Toolkit', url: '#' },
      { name: 'Affordable Housing Manual', url: '#' }
    ]
  },
  {
    id: 'alternative-materials',
    title: 'Alternative Building Materials and Technology',
    description: 'Innovative use of non-conventional materials like rammed earth, bamboo, and recycled industrial waste.',
    category: 'Materials',
    level: 'Under Graduate',
    sdgs: [9, 11, 12],
    duration: '36 Hours',
    difficulty: 'Intermediate',
    image: 'https://images.unsplash.com/photo-1518005020250-675f0f0fd174?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '15 Sessions (120 mins each)',
      '3 Sessions for Assignments & Quizzes',
      'Bio-composite Materials',
      'Recycled Aggregate Concrete',
      '3D Printing in Construction'
    ],
    sessions: [
      {
        id: 'am-s1',
        title: 'Session 1: Introduction to Alternative Materials',
        description: 'Exploring non-conventional building materials and their potential.',
        icon: 'BookOpen',
        topics: ['Sustainability in Materials', 'Carbon Footprint Analysis', 'Material Lifecycle']
      },
      {
        id: 'am-s2',
        title: 'Session 2: Earth as a Building Material',
        description: 'Rammed earth, adobe, and cob construction.',
        icon: 'Layers',
        topics: ['Soil Composition', 'Stabilization Techniques', 'Structural Properties']
      },
      {
        id: 'am-s3',
        title: 'Session 3: Bamboo as a Structural Material',
        description: 'Engineering and design with bamboo.',
        icon: 'Zap',
        topics: ['Bamboo Species', 'Treatment and Preservation', 'Joinery Details']
      },
      {
        id: 'am-s4',
        title: 'Session 4: Industrial Waste in Construction',
        description: 'Using fly ash, slag, and recycled aggregates.',
        icon: 'Activity',
        topics: ['Fly Ash Bricks', 'Slag Cement', 'Recycled Concrete']
      },
      {
        id: 'am-s5',
        title: 'Session 5: Bio-composite Materials',
        description: 'Hempcrete, mycelium, and other bio-based solutions.',
        icon: 'Filter',
        topics: ['Hempcrete Properties', 'Mycelium Insulation', 'Straw Bale Construction']
      },
      {
        id: 'am-s6',
        title: 'Session 6: Assessment 1',
        description: 'Test your knowledge on Sessions 1-5.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'am-s7',
        title: 'Session 7: Recycled Plastic and Rubber',
        description: 'Innovative use of waste polymers in building.',
        icon: 'Layers',
        topics: ['Plastic Bricks', 'Rubberized Asphalt', 'Plastic Timber']
      },
      {
        id: 'am-s8',
        title: 'Session 8: Glass and Ceramic Waste',
        description: 'Upcycling glass and ceramics for construction.',
        icon: 'Sun',
        topics: ['Glass Aggregates', 'Ceramic Tile Waste', 'Foamed Glass Insulation']
      },
      {
        id: 'am-s9',
        title: 'Session 9: Agricultural Waste Materials',
        description: 'Rice husk, bagasse, and coconut fiber.',
        icon: 'Wind',
        topics: ['Agro-waste Boards', 'Natural Fiber Reinforcement', 'Bio-fuels from Waste']
      },
      {
        id: 'am-s10',
        title: 'Session 10: Advanced Composite Materials',
        description: 'FRP, GFRC, and other high-performance alternatives.',
        icon: 'Cpu',
        topics: ['Fiber Reinforced Polymers', 'Glass Fiber Reinforced Concrete', 'Carbon Fiber in Construction']
      },
      {
        id: 'am-s11',
        title: 'Session 11: Testing and Certification',
        description: 'Ensuring the safety and performance of alternative materials.',
        icon: 'Shield',
        topics: ['Material Testing Standards', 'Building Codes for Alternatives', 'Certification Processes']
      },
      {
        id: 'am-s12',
        title: 'Session 12: Assessment 2',
        description: 'Test your knowledge on Sessions 7-11.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'am-s13',
        title: 'Session 13: Economic and Social Impacts',
        description: 'The broader implications of adopting alternative materials.',
        icon: 'TrendingUp',
        topics: ['Cost Comparison', 'Local Job Creation', 'Cultural Acceptance']
      },
      {
        id: 'am-s14',
        title: 'Session 14: Future Trends in Material Science',
        description: 'Self-healing concrete, 3D printed materials, and more.',
        icon: 'Cpu',
        topics: ['Bio-concrete', '3D Printing with Earth', 'Smart Materials']
      },
      {
        id: 'am-s15',
        title: 'Session 15: Final Assessment',
        description: 'Comprehensive assessment for the module.',
        icon: 'Award',
        topics: ['Final MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      }
    ],
    resources: [
      { name: 'Material Innovation Lab', url: '#' },
      { name: 'Sustainable Tech Database', url: '#' }
    ]
  },
  {
    id: 'business-sustainable-development',
    title: 'Business and Sustainable Development',
    description: 'Integrating sustainability into business strategies and corporate social responsibility for long-term value creation.',
    category: 'Theory',
    level: 'Post Graduate',
    sdgs: [8, 9, 12, 17],
    duration: '24 Hours',
    difficulty: 'Advanced',
    image: 'https://images.unsplash.com/photo-1454165833767-027ffea9e778?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '6 Sessions (120 mins each)',
      '3 MCQ Assessments',
      'CSR and ESG Frameworks',
      'Sustainable Supply Chains',
      'Circular Economy Business Models'
    ],
    sessions: [
      {
        id: 'bsd-s1',
        title: 'Session 1: Sustainable Business Fundamentals',
        description: 'Introduction to the business case for sustainability.',
        icon: 'BookOpen',
        topics: ['Triple Bottom Line', 'Corporate Sustainability', 'Stakeholder Theory'],
        videoUrl: 'https://drive.google.com/file/d/1b-osQNLEMoDh2b65Kb8kXBrSMFLiLb6a/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1PuaxVLuasI_137JM5tbEI6FsIpiH9yym/view?usp=drive_link' }
        ]
      },
      {
        id: 'bsd-s2',
        title: 'Session 2: ESG and CSR Frameworks',
        description: 'Exploring environmental, social, and governance metrics.',
        icon: 'Shield',
        topics: ['GRI Standards', 'UN Global Compact', 'ESG Reporting'],
        videoUrl: 'https://drive.google.com/file/d/1coF-ZZIvQPictVLwKDJhkHUdnCO77EbE/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1WiDHJ8oC9chLT_pFZUhpS6cDjmXHSJdY/view?usp=drive_link' }
        ]
      },
      {
        id: 'bsd-a1',
        title: 'Assessment 1',
        description: '20-question MCQ Assessment on Sessions 1-2.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'bsd-s3',
        title: 'Session 3: Sustainable Supply Chain Management',
        description: 'Managing environmental and social impacts across the value chain.',
        icon: 'Layers',
        topics: ['Green Procurement', 'Ethical Sourcing', 'Logistics Optimization'],
        videoUrl: 'https://drive.google.com/file/d/1H8TIvSJ5F1E1JzTaBzbOCsx25Cg2WkIQ/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1VES_ycC_bq1VwZBKi2SnrbEjU6gncoTa/view?usp=drive_link' }
        ]
      },
      {
        id: 'bsd-s4',
        title: 'Session 4: Circular Economy Business Models',
        description: 'Transitioning from linear to circular value creation.',
        icon: 'Activity',
        topics: ['Product-as-a-Service', 'Resource Recovery', 'Circular Design'],
        videoUrl: 'https://drive.google.com/file/d/1_EFqrl5Q-VkhHjKaIt3B090InFvBqY_L/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1NsJUGL2aPwVRw-thrJqy7BxEOmEj9D9B/view?usp=drive_link' }
        ]
      },
      {
        id: 'bsd-a2',
        title: 'Assessment 2',
        description: '20-question MCQ Assessment on Sessions 3-4.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'bsd-s5',
        title: 'Session 5: Sustainable Finance and Investment',
        description: 'The role of capital markets in driving sustainability.',
        icon: 'Zap',
        topics: ['Green Bonds', 'Impact Investing', 'Sustainable Banking'],
        videoUrl: 'https://drive.google.com/file/d/1EKC1yAZTPHPtfiQNVGhX8zdZr-Hqn3Rx/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1PU3tPLgOMJvqrazHlTZF1cnUUZI_dEav/view?usp=drive_link' }
        ]
      },
      {
        id: 'bsd-s6',
        title: 'Session 6: Strategic Leadership for Sustainability',
        description: 'Leading organizational change for a sustainable future.',
        icon: 'TrendingUp',
        topics: ['Change Management', 'Visionary Leadership', 'Future Trends'],
        videoUrl: 'https://drive.google.com/file/d/1MgCzz1OSwFaDdsmGM2Uw0CQidZJILTja/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/19hxQ5vOXe0APfX2dEDjAtD8479LsqwkN/view?usp=drive_link' }
        ]
      },
      {
        id: 'bsd-a3',
        title: 'Assessment 3',
        description: '20-question MCQ Assessment on Sessions 5-6.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      }
    ],
    resources: [
      { name: 'Session Schedule', url: '#' },
      { name: 'References', url: '#' },
      { name: 'Weblinks', url: '#' }
    ]
  },
  {
    id: 'sustainable-energy-auditing',
    title: 'Sustainable Energy Systems and Auditing',
    description: 'Comprehensive study of renewable energy technologies and systematic energy auditing processes.',
    category: 'Systems',
    level: 'Post Graduate',
    sdgs: [7, 11, 13],
    duration: '24 Hours',
    difficulty: 'Advanced',
    image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '6 Sessions (120 mins each)',
      '3 MCQ Assessments',
      'Energy Audit Methodologies',
      'Renewable Energy Integration',
      'HVAC and Lighting Optimization'
    ],
    sessions: [
      {
        id: 'sea-s1',
        title: 'Session 1: Energy Management Fundamentals',
        description: 'Introduction to energy conservation and management.',
        icon: 'BookOpen',
        topics: ['Energy Scenario', 'Energy Conservation Act', 'Energy Management Principles'],
        videoUrl: 'https://drive.google.com/file/d/11_pIKJ7_MQoyMVgKBfAKQAeW_x39I35U/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1FJdXahCGTPPiEIeCPSul7laJo0zpiMSu/view?usp=drive_link' }
        ]
      },
      {
        id: 'sea-s2',
        title: 'Session 2: Energy Audit Methodology',
        description: 'Step-by-step process of conducting an energy audit.',
        icon: 'Search',
        topics: ['Preliminary Audit', 'Detailed Audit', 'Energy Audit Instruments'],
        videoUrl: 'https://drive.google.com/file/d/1UW06W4os9tpghmycXBNbWZcTIa9i6qLg/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1C_35X97MwlGj5gdF7QDzLer9CSiUeOqo/view?usp=drive_link' }
        ]
      },
      {
        id: 'sea-a1',
        title: 'Assessment 1',
        description: '20-question MCQ Assessment on Sessions 1-2.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'sea-s3',
        title: 'Session 3: Renewable Energy Systems',
        description: 'Solar, wind, and bio-energy technologies.',
        icon: 'Sun',
        topics: ['Solar PV Design', 'Wind Energy Basics', 'Bio-energy Conversion'],
        videoUrl: 'https://drive.google.com/file/d/1EfoEkox7EVkfXs2Pw7owdcQ0Bo2Dd9-i/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1mmiIdA8a2XimuLPr6VBAP6bh9GCMO04F/view?usp=drive_link' }
        ]
      },
      {
        id: 'sea-s4',
        title: 'Session 4: HVAC and Thermal Systems',
        description: 'Optimizing heating, ventilation, and air conditioning.',
        icon: 'Wind',
        topics: ['Chiller Performance', 'Boiler Efficiency', 'Heat Recovery Systems'],
        videoUrl: 'https://drive.google.com/file/d/1LiEh_ACccwnmUos9vsGXcRxd7z7mziea/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1w5vfOCcZdEud6ee7Tk-n7yufwFgONUIl/view?usp=drive_link' }
        ]
      },
      {
        id: 'sea-a2',
        title: 'Assessment 2',
        description: '20-question MCQ Assessment on Sessions 3-4.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'sea-s5',
        title: 'Session 5: Electrical and Lighting Systems',
        description: 'Energy efficiency in electrical utilities.',
        icon: 'Zap',
        topics: ['Motor Efficiency', 'Lighting Design', 'Power Factor Improvement'],
        videoUrl: 'https://drive.google.com/file/d/1qQW4kgUV1ehcaDEBwKFUyTq2pgQ2PC5l/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1sN9Okflr60rTHleHCkhcL35a5mRKuyf8/view?usp=drive_link' }
        ]
      },
      {
        id: 'sea-s6',
        title: 'Session 6: Energy Economics and Policy',
        description: 'Financial analysis of energy projects.',
        icon: 'TrendingUp',
        topics: ['Payback Period', 'NPV and IRR', 'Energy Policies'],
        videoUrl: 'https://drive.google.com/file/d/14uNSGUXl9VQokOsIMH3g27FWublEPrNp/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/14PooiMulQ2gEr7Of7HUWG7qpkSwHo5O5/view?usp=drive_link' }
        ]
      },
      {
        id: 'sea-a3',
        title: 'Assessment 3',
        description: '20-question MCQ Assessment on Sessions 5-6.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      }
    ],
    resources: [
      { name: 'Session Schedule', url: '#' },
      { name: 'References', url: '#' },
      { name: 'Weblinks', url: '#' }
    ]
  },
  {
    id: 'psychrometry-green-building',
    title: 'Psychrometry and Green Building',
    description: 'Advanced analysis of moist air properties and their application in green building design.',
    category: 'Systems',
    level: 'Post Graduate',
    sdgs: [3, 7, 11, 13],
    duration: '24 Hours',
    difficulty: 'Advanced',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '6 Sessions (120 mins each)',
      '3 MCQ Assessments',
      'Psychrometric Processes',
      'Indoor Environmental Quality',
      'Passive Cooling Techniques'
    ],
    sessions: [
      {
        id: 'pgb-s1',
        title: 'Session 1: Psychrometric Properties',
        description: 'Fundamental properties of moist air.',
        icon: 'Droplets',
        topics: ['Dry Bulb Temperature', 'Relative Humidity', 'Enthalpy'],
        videoUrl: 'https://drive.google.com/file/d/1e3zZJ4G1tjnbI6hCxPELKf3OJE7tV5N5/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1NkAQjhcN1LntiCdqhuXObTsWUKCWvg_1/view?usp=drive_link' }
        ]
      },
      {
        id: 'pgb-s2',
        title: 'Session 2: Psychrometric Chart and Processes',
        description: 'Analyzing air conditioning processes on the chart.',
        icon: 'Activity',
        topics: ['Sensible Heating/Cooling', 'Humidification', 'Dehumidification'],
        videoUrl: 'https://drive.google.com/file/d/1N1TQ99Aulcon8T9rZmY3OrnJPyXjmQuz/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/12rMAKHlKy1JX4TRHGqjA1GHxC4ugpTbu/view?usp=drive_link' }
        ]
      },
      {
        id: 'pgb-a1',
        title: 'Assessment 1',
        description: '20-question MCQ Assessment on Sessions 1-2.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'pgb-s3',
        title: 'Session 3: Thermal Comfort Models',
        description: 'Human comfort in the built environment.',
        icon: 'Users',
        topics: ['PMV and PPD', 'Adaptive Comfort', 'ASHRAE Standard 55'],
        videoUrl: 'https://drive.google.com/file/d/1jgqe34tRRTT-MWMZ0FRga48WbFzzTSY8/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1HDtFnLUdmyjGiTA4tFmCokoJvuXYQgTg/view?usp=drive_link' }
        ]
      },
      {
        id: 'pgb-s4',
        title: 'Session 4: Indoor Air Quality (IAQ)',
        description: 'Ensuring healthy indoor environments.',
        icon: 'Wind',
        topics: ['Ventilation Rates', 'Pollutant Control', 'IAQ Standards'],
        videoUrl: 'https://drive.google.com/file/d/1cv7pPZxy9xhwjxgHqGLqvOboH0Qh47Lb/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1AVDyoS4oHVLO8BfbwcBznzydVwhhnokg/view?usp=drive_link' }
        ]
      },
      {
        id: 'pgb-a2',
        title: 'Assessment 2',
        description: '20-question MCQ Assessment on Sessions 3-4.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'pgb-s5',
        title: 'Session 5: Passive Cooling and Psychrometry',
        description: 'Applying psychrometric principles to passive design.',
        icon: 'Sun',
        topics: ['Evaporative Cooling', 'Desiccant Cooling', 'Night Purge'],
        videoUrl: 'https://drive.google.com/file/d/1BC8PjIF1FdLWialw3O2MJf1DJH8YH1ak/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1FPN012F5vKiIdNyFSNR8vSookwTDkll6/view?usp=drive_link' }
        ]
      },
      {
        id: 'pgb-s6',
        title: 'Session 6: Green Building Certification Systems',
        description: 'LEED, IGBC, and GRIHA requirements.',
        icon: 'Shield',
        topics: ['Energy and Atmosphere', 'Indoor Environmental Quality', 'Innovation in Design'],
        videoUrl: 'https://drive.google.com/file/d/1f-h9g2zW3dGXhyuaiFJFbV2ZADZCRLuX/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1ltLw9Vpn6t9NsN1tXzG23Ra0Rj3_xyoV/view?usp=drive_link' }
        ]
      },
      {
        id: 'pgb-a3',
        title: 'Assessment 3',
        description: '20-question MCQ Assessment on Sessions 5-6.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      }
    ],
    resources: [
      { name: 'Session Schedule', url: '#' },
      { name: 'References', url: '#' },
      { name: 'Weblinks', url: '#' }
    ]
  },
  {
    id: 'sustainability-landscape-design',
    title: 'Sustainability through Landscape Design',
    description: 'Exploring the role of landscape architecture in urban ecology and climate resilience.',
    category: 'Design',
    level: 'Post Graduate',
    sdgs: [11, 13, 15],
    duration: '24 Hours',
    difficulty: 'Advanced',
    image: 'https://images.unsplash.com/photo-1558449028-b53a39d100fc?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '6 Sessions (120 mins each)',
      '3 MCQ Assessments',
      'Urban Ecology Principles',
      'Water Sensitive Urban Design',
      'Biodiversity Conservation'
    ],
    sessions: [
      {
        id: 'sld-s1',
        title: 'Session 1: Principles of Sustainable Landscapes',
        description: 'Introduction to ecological landscape design.',
        icon: 'Leaf',
        topics: ['Ecosystem Services', 'Site Analysis', 'Sustainable Site Planning']
      },
      {
        id: 'sld-s2',
        title: 'Session 2: Urban Ecology and Biodiversity',
        description: 'Enhancing nature in the urban context.',
        icon: 'Activity',
        topics: ['Habitat Restoration', 'Native Plant Selection', 'Wildlife Corridors']
      },
      {
        id: 'sld-a1',
        title: 'Assessment 1',
        description: '20-question MCQ Assessment on Sessions 1-2.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'sld-s3',
        title: 'Session 3: Water Sensitive Urban Design (WSUD)',
        description: 'Managing water as a resource in the landscape.',
        icon: 'Droplets',
        topics: ['Rainwater Harvesting', 'Bioswales', 'Permeable Paving']
      },
      {
        id: 'sld-s4',
        title: 'Session 4: Landscape and Microclimate',
        description: 'Using vegetation to mitigate urban heat islands.',
        icon: 'Sun',
        topics: ['Evapotranspiration', 'Shading Strategies', 'Windbreaks']
      },
      {
        id: 'sld-a2',
        title: 'Assessment 2',
        description: '20-question MCQ Assessment on Sessions 3-4.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'sld-s5',
        title: 'Session 5: Sustainable Materials in Landscape',
        description: 'Low-impact materials for outdoor construction.',
        icon: 'Layers',
        topics: ['Recycled Aggregates', 'Sustainable Timber', 'Local Stone']
      },
      {
        id: 'sld-s6',
        title: 'Session 6: Productive Landscapes',
        description: 'Urban agriculture and edible landscapes.',
        icon: 'TrendingUp',
        topics: ['Community Gardens', 'Vertical Farming', 'Permaculture']
      },
      {
        id: 'sld-a3',
        title: 'Assessment 3',
        description: '20-question MCQ Assessment on Sessions 5-6.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      }
    ],
    resources: [
      { name: 'Session Schedule', url: '#' },
      { name: 'References', url: '#' },
      { name: 'Weblinks', url: '#' }
    ]
  },
  {
    id: 'sustainable-engineering-lca',
    title: 'Sustainable Engineering Concept and Life Cycle Analysis',
    description: 'Applying engineering principles to sustainability and quantifying environmental impacts through LCA.',
    category: 'Materials',
    level: 'Post Graduate',
    sdgs: [9, 12, 13],
    duration: '24 Hours',
    difficulty: 'Advanced',
    image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '6 Sessions (120 mins each)',
      '3 MCQ Assessments',
      'LCA Methodologies',
      'Embodied Energy Analysis',
      'Design for Environment'
    ],
    sessions: [
      {
        id: 'sel-s1',
        title: 'Session 1: Sustainable Engineering Principles',
        description: 'Introduction to green engineering.',
        icon: 'BookOpen',
        topics: ['Systems Thinking', 'Resource Efficiency', 'Pollution Prevention'],
        videoUrl: 'https://drive.google.com/file/d/1-VjtmzuQluI1jq2Sq06dIle8jkvQVv1j/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1Ju7t7jPY9dfx9O2VZAnjNQM4XsTh2Yqg/view?usp=drive_link' }
        ]
      },
      {
        id: 'sel-s2',
        title: 'Session 2: Life Cycle Thinking',
        description: 'Understanding the cradle-to-grave perspective.',
        icon: 'Activity',
        topics: ['Product Life Cycle', 'Environmental Impacts', 'Value Chain Analysis'],
        videoUrl: 'https://drive.google.com/file/d/1M-5NbsQFgELyXu4x4bkCjbGKD5Zv6o_U/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1wZGMFLuT4PJ-K6ZAQHkovlHl6eVRDGxy/view?usp=drive_link' }
        ]
      },
      {
        id: 'sel-a1',
        title: 'Assessment 1',
        description: '20-question MCQ Assessment on Sessions 1-2.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'sel-s3',
        title: 'Session 3: LCA Methodology: Goal and Scope',
        description: 'Defining the boundaries of an LCA study.',
        icon: 'Search',
        topics: ['Functional Unit', 'System Boundaries', 'Allocation Methods'],
        videoUrl: 'https://drive.google.com/file/d/1kFHMNTeDVhDZPfptYPFkPGW6FVSUFpPn/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1MELTATuOUqoLbNbjk_u2quO3REQqD-7w/view?usp=drive_link' }
        ]
      },
      {
        id: 'sel-s4',
        title: 'Session 4: Life Cycle Inventory and Impact Assessment',
        description: 'Quantifying inputs, outputs, and impacts.',
        icon: 'Layers',
        topics: ['Data Collection', 'Impact Categories', 'Normalization and Weighting'],
        videoUrl: 'https://drive.google.com/file/d/1HzjTDU5jdV7zFI0mmHkbKeI5xZmRT_93/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/16lD2k_bfPk_rvQIQ_zURB9CO9H9rd6I9/view?usp=drive_link' }
        ]
      },
      {
        id: 'sel-a2',
        title: 'Assessment 2',
        description: '20-question MCQ Assessment on Sessions 3-4.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'sel-s5',
        title: 'Session 5: Embodied Energy and Carbon',
        description: 'Analyzing the hidden impacts of materials.',
        icon: 'Zap',
        topics: ['Embodied Energy Calculations', 'Carbon Footprinting', 'Material Selection'],
        videoUrl: 'https://drive.google.com/file/d/1fvoGXxMMosh0td4e7vAVNDTtuP6Xf_dl/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1IpRJgZELvzKeLd15bR4QFhgdxALiIrZG/view?usp=drive_link' }
        ]
      },
      {
        id: 'sel-s6',
        title: 'Session 6: Design for Environment (DfE)',
        description: 'Integrating LCA into the design process.',
        icon: 'PenTool',
        topics: ['Eco-design', 'Design for Disassembly', 'Sustainable Innovation'],
        videoUrl: 'https://drive.google.com/file/d/1ZhoA2sxB3rHacPs48VZg5WKAVWjYQWUJ/view?usp=drive_link',
        resources: [
          { name: 'Session Reference Notes (PDF)', url: 'https://drive.google.com/file/d/1-I0xk2mWLpa5ByMaRK0UipoYh_dYRCLT/view?usp=drive_link' }
        ]
      },
      {
        id: 'sel-a3',
        title: 'Assessment 3',
        description: '20-question MCQ Assessment on Sessions 5-6.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      }
    ],
    resources: [
      { name: 'Session Schedule', url: '#' },
      { name: 'References', url: '#' },
      { name: 'Weblinks', url: '#' }
    ]
  },
  {
    id: 'climate-responsive',
    title: 'Climate Responsive Building Design',
    description: 'Designing buildings that actively respond to local weather patterns to minimize energy consumption.',
    category: 'Design',
    level: 'Under Graduate',
    sdgs: [7, 11, 13],
    duration: '36 Hours',
    difficulty: 'Intermediate',
    image: 'https://images.unsplash.com/photo-1510074377623-8cf13fb86c08?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '15 Sessions (120 mins each)',
      '3 Sessions for Assignments & Quizzes',
      'Psychrometric Chart Analysis',
      'Passive Cooling Strategies',
      'Envelope Optimization'
    ],
    sessions: [
      {
        id: 'cr-s1',
        title: 'Session 1: Introduction to Climate Responsive Design',
        description: 'Understanding the relationship between climate and architecture.',
        icon: 'BookOpen',
        topics: ['Global Climate Zones', 'Microclimate Analysis', 'Thermal Comfort Models']
      },
      {
        id: 'cr-s2',
        title: 'Session 2: Solar Geometry and Shading',
        description: 'Optimizing building orientation and shading devices.',
        icon: 'Sun',
        topics: ['Sun Path Diagrams', 'Solar Heat Gain', 'Shading Design Strategies']
      },
      {
        id: 'cr-s3',
        title: 'Session 3: Natural Ventilation Strategies',
        description: 'Passive cooling through airflow.',
        icon: 'Wind',
        topics: ['Cross Ventilation', 'Stack Ventilation', 'Night Purge Cooling']
      },
      {
        id: 'cr-s4',
        title: 'Session 4: Thermal Mass and Insulation',
        description: 'Managing heat transfer through the building envelope.',
        icon: 'Layers',
        topics: ['Thermal Lag', 'Insulation Materials', 'Phase Change Materials']
      },
      {
        id: 'cr-s5',
        title: 'Session 5: Daylighting and Visual Comfort',
        description: 'Integrating natural light into design.',
        icon: 'Sun',
        topics: ['Daylight Factor', 'Glare Mitigation', 'Light Shelves and Tubes']
      },
      {
        id: 'cr-s6',
        title: 'Session 6: Assessment 1',
        description: 'Test your knowledge on Sessions 1-5.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'cr-s7',
        title: 'Session 7: Passive Heating Systems',
        description: 'Strategies for cold and temperate climates.',
        icon: 'Sun',
        topics: ['Direct Gain', 'Trombe Walls', 'Sunspaces']
      },
      {
        id: 'cr-s8',
        title: 'Session 8: Evaporative Cooling and Humidity Control',
        description: 'Managing comfort in hot-dry and hot-humid climates.',
        icon: 'Droplets',
        topics: ['Passive Evaporative Coolers', 'Dehumidification Strategies', 'Courtyard Microclimates']
      },
      {
        id: 'cr-s9',
        title: 'Session 9: Building Envelope Optimization',
        description: 'Designing high-performance facades.',
        icon: 'Layers',
        topics: ['WWR (Window-to-Wall Ratio)', 'Dynamic Envelopes', 'Green Roofs and Walls']
      },
      {
        id: 'cr-s10',
        title: 'Session 10: Climate Analysis Software',
        description: 'Using digital tools for environmental modeling.',
        icon: 'Cpu',
        topics: ['Climate Consultant', 'Ladybug/Honeybee', 'EnergyPlus Basics']
      },
      {
        id: 'cr-s11',
        title: 'Session 11: Net-Zero Energy Buildings (NZEB)',
        description: 'Achieving energy balance in climate-responsive design.',
        icon: 'Zap',
        topics: ['Renewable Integration', 'Energy Demand Reduction', 'NZEB Standards']
      },
      {
        id: 'cr-s12',
        title: 'Session 12: Assessment 2',
        description: 'Test your knowledge on Sessions 7-11.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'cr-s13',
        title: 'Session 13: Adaptive Comfort and User Well-being',
        description: 'The human element in climate-responsive design.',
        icon: 'Users',
        topics: ['Adaptive Comfort Theory', 'Indoor Air Quality', 'Biophilic Design']
      },
      {
        id: 'cr-s14',
        title: 'Session 14: Climate Change Adaptation',
        description: 'Designing for future climate scenarios.',
        icon: 'TrendingUp',
        topics: ['Resilient Design', 'Future Weather Data', 'Urban Heat Island Mitigation']
      },
      {
        id: 'cr-s15',
        title: 'Session 15: Final Assessment',
        description: 'Comprehensive assessment for the module.',
        icon: 'Award',
        topics: ['Final MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      }
    ],
    resources: [
      { name: 'Climate Design Handbook', url: '#' },
      { name: 'Weather Data Analysis Tool', url: '#' },
      { name: 'Sessions Schedule', url: 'https://drive.google.com/file/d/1W0m9_e_jfx221m7HfNubP4rt2aNcXBjK/view?usp=drive_link' }
    ]
  },
  {
    id: 'digital-architecture',
    title: 'Digital Architecture',
    description: 'Leveraging computational tools and parametric design to solve complex architectural and environmental problems.',
    category: 'Design',
    level: 'Under Graduate',
    sdgs: [9, 11],
    duration: '36 Hours',
    difficulty: 'Advanced',
    image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '15 Sessions (120 mins each)',
      '3 Sessions for Assignments & Quizzes',
      'Parametric Modeling (Grasshopper)',
      'Generative Design Workflows',
      'BIM Integration for Sustainability'
    ],
    sessions: [
      {
        id: 'da-s1',
        title: 'Session 1: Introduction to Digital Architecture',
        description: 'History and evolution of computational design.',
        icon: 'BookOpen',
        topics: ['Digital Turn in Architecture', 'CAD vs. Computational Design', 'Algorithmic Thinking']
      },
      {
        id: 'da-s2',
        title: 'Session 2: Parametric Modeling Fundamentals',
        description: 'Core concepts of associative geometry.',
        icon: 'Cpu',
        topics: ['Parameters and Variables', 'Data Trees and Lists', 'Visual Programming (Grasshopper)']
      },
      {
        id: 'da-s3',
        title: 'Session 3: Generative Design Workflows',
        description: 'Using algorithms to explore design variations.',
        icon: 'Activity',
        topics: ['Evolutionary Solvers', 'Form-finding Algorithms', 'Optimization Goals']
      },
      {
        id: 'da-s4',
        title: 'Session 4: BIM and Computational Integration',
        description: 'Bridging parametric design and building information modeling.',
        icon: 'Layers',
        topics: ['Revit/Rhino.Inside', 'Data Interoperability', 'Automated Documentation']
      },
      {
        id: 'da-s5',
        title: 'Session 5: Digital Fabrication Basics',
        description: 'Translating digital models into physical prototypes.',
        icon: 'PenTool',
        topics: ['CNC Milling', 'Laser Cutting', '3D Printing Technologies']
      },
      {
        id: 'da-s6',
        title: 'Session 6: Assessment 1',
        description: 'Test your knowledge on Sessions 1-5.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'da-s7',
        title: 'Session 7: Advanced Geometry and Surfaces',
        description: 'NURBS, Meshes, and Sub-D modeling.',
        icon: 'Layers',
        topics: ['Curvature Analysis', 'Panelization Strategies', 'Complex Surface Rationalization']
      },
      {
        id: 'da-s8',
        title: 'Session 8: Environmental Simulation in Parametric Design',
        description: 'Integrating performance analysis into the design loop.',
        icon: 'Sun',
        topics: ['Solar and Daylight Analysis', 'CFD Basics for Architects', 'Energy Modeling Integration']
      },
      {
        id: 'da-s9',
        title: 'Session 9: Robotic Fabrication in Architecture',
        description: 'Exploring the potential of industrial robots.',
        icon: 'Cpu',
        topics: ['Robot Programming', 'Additive and Subtractive Manufacturing', 'On-site Robotics']
      },
      {
        id: 'da-s10',
        title: 'Session 10: AI and Machine Learning in Design',
        description: 'The next frontier of digital architecture.',
        icon: 'Zap',
        topics: ['Neural Networks for Form Generation', 'Predictive Analytics', 'AI-assisted Workflows']
      },
      {
        id: 'da-s11',
        title: 'Session 11: Scripting for Architects (Python/C#)',
        description: 'Extending visual programming with code.',
        icon: 'PenTool',
        topics: ['Python in Rhino/Grasshopper', 'Custom Component Development', 'API Interactions']
      },
      {
        id: 'da-s12',
        title: 'Session 12: Assessment 2',
        description: 'Test your knowledge on Sessions 7-11.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'da-s13',
        title: 'Session 13: Interactive and Responsive Environments',
        description: 'Designing buildings that react to their surroundings.',
        icon: 'Activity',
        topics: ['Sensors and Actuators', 'Arduino for Architects', 'Kinetic Facades']
      },
      {
        id: 'da-s14',
        title: 'Session 14: Digital Twins and Smart Cities',
        description: 'The role of digital architecture at the urban scale.',
        icon: 'Globe',
        topics: ['IoT Integration', 'Real-time Data Visualization', 'Urban Scale Simulation']
      },
      {
        id: 'da-s15',
        title: 'Session 15: Final Assessment',
        description: 'Comprehensive assessment for the module.',
        icon: 'Award',
        topics: ['Final MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      }
    ],
    resources: [
      { name: 'Computational Design Guide', url: '#' },
      { name: 'Scripting for Architects', url: '#' }
    ]
  },
  {
    id: 'green-building-rating',
    title: 'Green Building Rating System',
    description: 'Comprehensive overview of global rating systems like LEED, GRIHA, and BREEAM for sustainable certification.',
    category: 'Theory',
    level: 'Under Graduate',
    sdgs: [7, 11, 12, 13],
    duration: '36 Hours',
    difficulty: 'Intermediate',
    image: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '15 Sessions (120 mins each)',
      '3 Sessions for Assignments & Quizzes',
      'Certification Process & Documentation',
      'Credit Categories & Weightage',
      'Post-Occupancy Evaluation'
    ],
    sessions: [
      {
        id: 'gb-s1',
        title: 'Session 1: Introduction to Rating Systems',
        description: 'Overview of global and local green building certifications.',
        icon: 'BookOpen',
        topics: ['History of LEED/GRIHA', 'Need for Certification', 'Market Transformation']
      },
      {
        id: 'gb-s2',
        title: 'Session 2: Site Selection and Planning',
        description: 'Sustainable site criteria in rating systems.',
        icon: 'Map',
        topics: ['Brownfield Redevelopment', 'Alternative Transportation', 'Heat Island Effect']
      },
      {
        id: 'gb-s3',
        title: 'Session 3: Water Efficiency',
        description: 'Strategies for reducing water consumption.',
        icon: 'Droplets',
        topics: ['Water Efficient Landscaping', 'Low-flow Fixtures', 'Wastewater Treatment and Reuse']
      },
      {
        id: 'gb-s4',
        title: 'Session 4: Energy and Atmosphere',
        description: 'The core of green building performance.',
        icon: 'Zap',
        topics: ['Energy Modeling', 'Renewable Energy Systems', 'Refrigerant Management']
      },
      {
        id: 'gb-s5',
        title: 'Session 5: Materials and Resources',
        description: 'Sustainable sourcing and waste management.',
        icon: 'Layers',
        topics: ['Recycled Content', 'Regional Materials', 'Construction Waste Management']
      },
      {
        id: 'gb-s6',
        title: 'Session 6: Assessment 1',
        description: 'Test your knowledge on Sessions 1-5.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'gb-s7',
        title: 'Session 7: Indoor Environmental Quality (IEQ)',
        description: 'Ensuring occupant health and comfort.',
        icon: 'Activity',
        topics: ['Low-VOC Materials', 'Daylighting and Views', 'Thermal Comfort Standards']
      },
      {
        id: 'gb-s8',
        title: 'Session 8: Innovation in Design',
        description: 'Going beyond standard requirements.',
        icon: 'Cpu',
        topics: ['Exemplary Performance', 'Innovative Strategies', 'LEED Accredited Professional Role']
      },
      {
        id: 'gb-s9',
        title: 'Session 9: Regional Priority',
        description: 'Addressing specific local environmental concerns.',
        icon: 'Globe',
        topics: ['Geographical Priorities', 'Local Environmental Challenges']
      },
      {
        id: 'gb-s10',
        title: 'Session 10: Documentation and Certification Process',
        description: 'Navigating the administrative side of rating systems.',
        icon: 'FileText',
        topics: ['Registration', 'Submission Requirements', 'Review and Appeals']
      },
      {
        id: 'gb-s11',
        title: 'Session 11: Comparing Global Systems',
        description: 'LEED vs. BREEAM vs. GRIHA vs. EDGE.',
        icon: 'TrendingUp',
        topics: ['System Structure', 'Weightage Comparison', 'Global Applicability']
      },
      {
        id: 'gb-s12',
        title: 'Session 12: Assessment 2',
        description: 'Test your knowledge on Sessions 7-11.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'gb-s13',
        title: 'Session 13: Post-Occupancy Evaluation (POE)',
        description: 'Verifying performance after the building is occupied.',
        icon: 'CheckCircle',
        topics: ['Occupant Surveys', 'Energy Audits', 'Continuous Commissioning']
      },
      {
        id: 'gb-s14',
        title: 'Session 14: Future of Rating Systems',
        description: 'Moving towards regenerative and net-positive design.',
        icon: 'TrendingUp',
        topics: ['Living Building Challenge', 'WELL Building Standard', 'Zero Carbon Certifications']
      },
      {
        id: 'gb-s15',
        title: 'Session 15: Final Assessment',
        description: 'Comprehensive assessment for the module.',
        icon: 'Award',
        topics: ['Final MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      }
    ],
    resources: [
      { name: 'GRIHA Manual', url: '#' },
      { name: 'LEED Checklist', url: '#' }
    ]
  },
  {
    id: 'landscape-urbanism',
    title: 'Landscape Urbanism',
    description: 'Integrating landscape design with urban planning to create ecologically functional and resilient cities.',
    category: 'Theory',
    level: 'Under Graduate',
    sdgs: [11, 13, 15],
    duration: '36 Hours',
    difficulty: 'Advanced',
    image: 'https://images.unsplash.com/photo-1503387837-b159950e7b84?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '15 Sessions (120 mins each)',
      '3 Sessions for Assignments & Quizzes',
      'Ecological Infrastructure',
      'Urban Heat Island Mitigation',
      'Public Space Design'
    ],
    sessions: [
      {
        id: 'lu-s1',
        title: 'Session 1: Introduction to Landscape Urbanism',
        description: 'Defining the field and its core principles.',
        icon: 'BookOpen',
        topics: ['Landscape as Urban Infrastructure', 'Ecological Urbanism', 'History of the Field'],
        resources: [{ name: 'Session 1 Resource', url: 'https://drive.google.com/file/d/1N_cKksYzYD9WXR5yTBVEmTKweTnZBG4g/view?usp=drive_link' }]
      },
      {
        id: 'lu-s2',
        title: 'Session 2: Ecological Systems in Cities',
        description: 'Understanding urban ecosystems and biodiversity.',
        icon: 'Activity',
        topics: ['Urban Hydrology', 'Soil Health in Cities', 'Urban Flora and Fauna'],
        resources: [{ name: 'Session 2 Resource', url: 'https://drive.google.com/file/d/1pxad-DCxRuGmdc3LrOrlYMsUTlr2Xzuh/view?usp=drive_link' }]
      },
      {
        id: 'lu-s3',
        title: 'Session 3: Green Infrastructure Design',
        description: 'Designing functional green spaces.',
        icon: 'Layers',
        topics: ['Bioswales and Rain Gardens', 'Green Roofs and Walls', 'Urban Forests'],
        resources: [{ name: 'Session 3 Resource', url: 'https://drive.google.com/file/d/1haIyUCEEjEp2HFtnyjInxYq_Uc4UONrY/view?usp=drive_link' }]
      },
      {
        id: 'lu-s4',
        title: 'Session 4: Urban Water Management',
        description: 'Integrating water into the urban landscape.',
        icon: 'Droplets',
        topics: ['Sponge Cities', 'Waterfront Redevelopment', 'Daylighting Streams'],
        resources: [{ name: 'Session 4 Resource', url: 'https://drive.google.com/file/d/1EUyCuCVqUwCTUNO_nyNpixIuy3FYnxeC/view?usp=drive_link' }]
      },
      {
        id: 'lu-s5',
        title: 'Session 5: Public Space and Social Resilience',
        description: 'Designing for people and community.',
        icon: 'Users',
        topics: ['Inclusive Design', 'Tactical Urbanism', 'Parks and Plazas'],
        resources: [{ name: 'Session 5 Resource', url: 'https://drive.google.com/file/d/1Bty-MbS3lHW2b7ZMgjxcoqyYbsMXAwdY/view?usp=drive_link' }]
      },
      {
        id: 'lu-s6',
        title: 'Session 6: Assessment 1',
        description: 'Test your knowledge on Sessions 1-5.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#',
        resources: [{ name: 'Session 6 Resource', url: 'https://drive.google.com/file/d/160OWAZNetxEQ6tmw6_xOhXqYbVYo5-Fn/view?usp=drive_link' }]
      },
      {
        id: 'lu-s7',
        title: 'Session 7: Urban Heat Island Mitigation',
        description: 'Strategies for cooling the city.',
        icon: 'Sun',
        topics: ['Albedo and Reflective Surfaces', 'Evapotranspiration', 'Urban Geometry and Airflow'],
        resources: [{ name: 'Session 7 Resource', url: 'https://drive.google.com/file/d/1D0qVUpyGlSiOATQhgFDpCUeZA7z5FmGH/view?usp=drive_link' }]
      },
      {
        id: 'lu-s8',
        title: 'Session 8: Brownfield Restoration',
        description: 'Transforming industrial sites into ecological landscapes.',
        icon: 'Layers',
        topics: ['Phytoremediation', 'Soil Remediation', 'Post-industrial Park Design'],
        resources: [{ name: 'Session 8 Resource', url: 'https://drive.google.com/file/d/1rid_C3pZAaL8cmWHGMQFU1Ygyft1YCtf/view?usp=drive_link' }]
      },
      {
        id: 'lu-s9',
        title: 'Session 9: Urban Agriculture and Food Systems',
        description: 'Integrating food production into the city.',
        icon: 'Activity',
        topics: ['Community Gardens', 'Vertical Farming', 'Edible Landscapes'],
        resources: [{ name: 'Session 9 Resource', url: 'https://drive.google.com/file/d/1C1xQWrOqxXFaq1Ybd8dlY0UymyiwPu6v/view?usp=drive_link' }]
      },
      {
        id: 'lu-s10',
        title: 'Session 10: Transport and Landscape',
        description: 'Designing sustainable mobility corridors.',
        icon: 'Map',
        topics: ['Transit-Oriented Development (TOD)', 'Green Streets', 'Active Transport Networks'],
        resources: [{ name: 'Session 10 Resource', url: 'https://drive.google.com/file/d/1546RmEPzaw_CnKDODgjxo_dklTWiWgHn/view?usp=drive_link' }]
      },
      {
        id: 'lu-s11',
        title: 'Session 11: Climate Change Adaptation in Cities',
        description: 'Designing for resilience against sea-level rise and extreme weather.',
        icon: 'TrendingUp',
        topics: ['Coastal Protection', 'Flood Mitigation', 'Resilient Urban Forms'],
        resources: [{ name: 'Session 11 Resource', url: 'https://drive.google.com/file/d/1E6BJkFOcVdS2ItYvogisL8hnIAN1wYfe/view?usp=drive_link' }]
      },
      {
        id: 'lu-s12',
        title: 'Session 12: Assessment 2',
        description: 'Test your knowledge on Sessions 7-11.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#',
        resources: [{ name: 'Session 12 Resource', url: 'https://drive.google.com/file/d/1pgv5vxIJFTzpYcari2Avs441TfZpdOtq/view?usp=drive_link' }]
      },
      {
        id: 'lu-s13',
        title: 'Session 13: Policy and Planning Frameworks',
        description: 'Implementing landscape urbanism at the city scale.',
        icon: 'Shield',
        topics: ['Zoning for Ecology', 'Urban Design Guidelines', 'Public-Private Partnerships'],
        resources: [{ name: 'Session 13 Resource', url: 'https://drive.google.com/file/d/1KmzNbczhBAJAKmoKQtWTDvE28lJJNNG5/view?usp=drive_link' }]
      },
      {
        id: 'lu-s14',
        title: 'Session 14: Future of Landscape Urbanism',
        description: 'Emerging trends and technologies.',
        icon: 'Cpu',
        topics: ['Smart Landscapes', 'Digital Ecology', 'Regenerative Urbanism'],
        resources: [{ name: 'Session 14 Resource', url: 'https://drive.google.com/file/d/1KRnR97CJvUTRZJflIXb6GkHqIWZC7Ij0/view?usp=drive_link' }]
      },
      {
        id: 'lu-s15',
        title: 'Session 15: Final Assessment',
        description: 'Comprehensive assessment for the module.',
        icon: 'Award',
        topics: ['Final MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#',
        resources: [{ name: 'Session 15 Resource', url: 'https://drive.google.com/file/d/187GzEXrcjFIRRctaJLlhu1xzieOKuvqt/view?usp=drive_link' }]
      }
    ],
    resources: [
      { name: 'Urban Ecology Toolkit', url: '#' },
      { name: 'Resilient City Case Studies', url: '#' }
    ]
  },
  {
    id: 'waste-management',
    title: 'Sustainable Waste Management',
    description: 'Managing construction and demolition waste through the lens of circular economy and zero-waste principles.',
    category: 'Systems',
    level: 'Under Graduate',
    sdgs: [11, 12],
    duration: '36 Hours',
    difficulty: 'Beginner',
    image: 'https://drive.google.com/thumbnail?id=1b6GBGje_Kn4Ox-SD-KpwD4ECGQmizin6&sz=w800',
    hoverImage: 'https://drive.google.com/uc?id=1b6GBGje_Kn4Ox-SD-KpwD4ECGQmizin6',
    content: [
      '15 Sessions (120 mins each)',
      '3 Sessions for Assignments & Quizzes',
      'Waste Segregation on Site',
      'Upcycling Construction Debris',
      'Policy and Waste Audits'
    ],
    sessions: [
      {
        id: 'wm-s1',
        title: 'Session 1: Introduction to Sustainable Waste Management',
        description: 'Overview of waste challenges and the circular economy.',
        icon: 'BookOpen',
        topics: ['Global Waste Trends', 'Circular Economy Principles', 'Waste Hierarchy'],
        resources: [
          { name: 'Introduction to Waste Management', url: 'https://drive.google.com/file/d/12i5oN13s63stIT2B1bCQ0Em-4rRo8JUr/view?usp=drive_link' }
        ]
      },
      {
        id: 'wm-s2',
        title: 'Session 2: Construction and Demolition (C&D) Waste',
        description: 'Managing waste from the building sector.',
        icon: 'Layers',
        topics: ['Waste Characterization', 'On-site Segregation', 'Recycling Potential of C&D Waste'],
        resources: [
          { name: 'C&D Waste Management', url: 'https://drive.google.com/file/d/1qFt-GbH1YRZh0I6Vj8iQScGoIJGYPepY/view?usp=drive_link' }
        ]
      },
      {
        id: 'wm-s3',
        title: 'Session 3: Waste Reduction in Design',
        description: 'Strategies for minimizing waste before construction starts.',
        icon: 'PenTool',
        topics: ['Design for Disassembly (DfD)', 'Modular Design', 'Material Optimization'],
        resources: [
          { name: 'Waste Reduction Strategies', url: 'https://drive.google.com/file/d/10FWwyDH_2Lw4WZfQErloMAofrtjMdsqw/view?usp=drive_link' }
        ]
      },
      {
        id: 'wm-s4',
        title: 'Session 4: Recycling and Upcycling Techniques',
        description: 'Transforming waste into valuable resources.',
        icon: 'Activity',
        topics: ['Recycled Aggregates', 'Upcycled Building Components', 'Market for Recycled Materials'],
        resources: [
          { name: 'Recycling Techniques', url: 'https://drive.google.com/file/d/1A2WerIOLOlMR8s-i7rIrAjSpRPFsUAPx/view?usp=drive_link' }
        ]
      },
      {
        id: 'wm-s5',
        title: 'Session 5: Hazardous Waste Management',
        description: 'Safe handling and disposal of dangerous materials.',
        icon: 'Shield',
        topics: ['Asbestos Handling', 'Chemical Waste', 'Electronic Waste in Buildings'],
        resources: [
          { name: 'Hazardous Waste Safety', url: 'https://drive.google.com/file/d/1or9FyJc2KpVLj1MdSkovWsicvBTvTBLq/view?usp=drive_link' }
        ]
      },
      {
        id: 'wm-s6',
        title: 'Session 6: Assessment 1',
        description: 'Test your knowledge on Sessions 1-5.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: 'https://drive.google.com/file/d/1RI4C-6-wHolCzbfwALTGmurPm4jqOvRK/view?usp=drive_link'
      },
      {
        id: 'wm-s7',
        title: 'Session 7: Waste Audits and Planning',
        description: 'Measuring and managing waste on projects.',
        icon: 'FileText',
        topics: ['Waste Audit Methodology', 'Waste Management Plans', 'Tracking and Reporting'],
        resources: [
          { name: 'Waste Audit Guide', url: 'https://drive.google.com/file/d/1Q4goXBlpt2JDKqfA_Ub7oQvq1JVANlsr/view?usp=drive_link' }
        ]
      },
      {
        id: 'wm-s8',
        title: 'Session 8: Policy and Regulation',
        description: 'Legal frameworks for waste management.',
        icon: 'Shield',
        topics: ['C&D Waste Rules', 'Extended Producer Responsibility (EPR)', 'International Standards'],
        resources: [
          { name: 'Waste Policies', url: 'https://drive.google.com/file/d/1C4y_Z2QNkWSG97Wz4fnjfbTD2dtnNQqk/view?usp=drive_link' }
        ]
      },
      {
        id: 'wm-s9',
        title: 'Session 9: Organic Waste Management in Buildings',
        description: 'Managing food and landscape waste.',
        icon: 'Droplets',
        topics: ['On-site Composting', 'Biogas Systems', 'Zero Waste Kitchens'],
        resources: [
          { name: 'Organic Waste Solutions', url: 'https://drive.google.com/file/d/13gG40kNnCqEn6tCZlQgPK-UydUrqMLxG/view?usp=drive_link' }
        ]
      },
      {
        id: 'wm-s10',
        title: 'Session 10: Economic Aspects of Waste Management',
        description: 'The business case for zero waste.',
        icon: 'TrendingUp',
        topics: ['Cost Savings from Waste Reduction', 'Revenue from Recyclables', 'Incentives and Taxes']
      },
      {
        id: 'wm-s11',
        title: 'Session 11: Technology and Innovation in Waste',
        description: 'Digital tools and advanced recycling technologies.',
        icon: 'Cpu',
        topics: ['Smart Waste Bins', 'BIM for Waste Management', 'Automated Sorting Systems']
      },
      {
        id: 'wm-s12',
        title: 'Session 12: Assessment 2',
        description: 'Test your knowledge on Sessions 7-11.',
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      {
        id: 'wm-s13',
        title: 'Session 13: Case Studies: Zero Waste Projects',
        description: 'Learning from successful implementations.',
        icon: 'CheckCircle',
        topics: ['Zero Waste Cities', 'Sustainable Construction Sites', 'Circular Material Loops']
      },
      {
        id: 'wm-s14',
        title: 'Session 14: Community and Stakeholder Engagement',
        description: 'The social side of waste management.',
        icon: 'Users',
        topics: ['Behavioral Change', 'Stakeholder Mapping', 'Public Awareness Campaigns']
      },
      {
        id: 'wm-s15',
        title: 'Session 15: Final Assessment',
        description: 'Comprehensive assessment for the module.',
        icon: 'Award',
        topics: ['Final MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      }
    ],
    resources: [
      { name: 'Session Schedule', url: 'https://drive.google.com/file/d/1sKPeo1ntMgTz1__U7UbLNxP-KUPQQszz/view?usp=drive_link' },
      { name: 'Feedback', url: '#feedback' }
    ]
  },
  {
    id: 'water-management',
    title: 'Wastewater Management',
    description: 'Comprehensive study of world water resources, threats, and protection strategies, focusing on sanitation and wastewater sectors in developing countries.',
    category: 'Systems',
    level: 'Under Graduate',
    sdgs: [6, 11],
    duration: '36 Hours',
    difficulty: 'Beginner',
    image: 'https://drive.google.com/thumbnail?id=1YIsY63YyPQKjRasM_I-h4ECQIxYkNPs7&sz=w1000',
    hoverImage: 'https://drive.google.com/uc?id=1YIsY63YyPQKjRasM_I-h4ECQIxYkNPs7',
    sidebarImage: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=800&h=1200',
    content: [
      '18 Sessions (120 mins each)',
      '3 Assessments (MCQ Based)',
      'World Water Resources & Threats',
      'Sanitation in Developing Countries',
      'DEWATS: Types, Components & Planning',
      'Water Treatment & System Design',
      'Hydraulic Calculations & Modeling'
    ],
    sessions: [
      {
        id: 'wm-s1',
        title: 'Session 1: Intro to Water Scenario & Impact',
        description: 'Understanding global renewable water trends, defining water scarcity thresholds, and analyzing regional disparities in availability.',
        icon: 'Droplets',
        topics: [
          'Global Renewable Water Trends',
          'Defining Scarcity: Water Stress, Absolute Scarcity',
          'Sectoral Demand: Agriculture, Industry, Municipal',
          'The Energy-Water Nexus',
          'Climate Change Patterns'
        ],
        resources: [
          { name: 'Study Material 1A', url: 'https://drive.google.com/file/d/1NYSy96UiSvneRIcV0m4JdMMeJ4xy3x0A/view?usp=drive_link' },
          { name: 'Study Material 1B', url: 'https://drive.google.com/open?id=1YmxJntNXyVS5tVf34HYGCG6EbJQ1bLGn&usp=drive_copy' }
        ]
      },
      {
        id: 'wm-s2',
        title: 'Session 2: Global Water Bankruptcy',
        description: 'Moving beyond the "crisis" narrative to understand structural bankruptcy where demand exceeds renewable inflows permanently.',
        icon: 'TrendingDown',
        topics: [
          'The "Crisis" Illusion vs. Structural Bankruptcy',
          'Four Pillars of Water Emergency',
          'Groundwater Crisis',
          'The Invisible Threat: PFAS',
          'Virtual Water Trade'
        ],
        resources: [
          { name: 'Study Material 2', url: 'https://drive.google.com/file/d/1KRVx9Yl841RxxPclMvns1-Duzo2t_LyE/view?usp=drive_link' }
        ]
      },
      {
        id: 'wm-s3',
        title: 'Session 3: India\'s Water Landscape & Policy',
        description: 'A deep dive into India\'s specific water challenges, constitutional rights, and the evolution of national water policies.',
        icon: 'Map',
        topics: [
          'Core Imbalance: Population vs Resources',
          'Article 21: Right to Water',
          'National Water Policy Evolution',
          'Governance: CGWA and State-level administration',
          'Corporate Stewardship'
        ],
        resources: [
          { name: 'Study Material 3', url: 'https://drive.google.com/file/d/1ojzmJbAKoQE5kQXwXMrkkjkNYZohCksZ/view?usp=drive_link' }
        ]
      },
      { 
        id: 'wm-s4', 
        title: 'Session 4: Sanitation Sectors in Developing Countries', 
        description: 'Analyzing the specific challenges and opportunities for sanitation in rapidly urbanizing developing regions.', 
        icon: 'Activity',
        topics: [
          'Urban Sanitation Gap',
          'On-site vs. Off-site Sanitation',
          'Fecal Sludge Management (FSM)',
          'Social and Cultural Barriers',
          'Case Studies: CLTS projects'
        ],
        resources: [
          { name: 'Study Material 4', url: 'https://drive.google.com/file/d/1WVywX794pSidLDLnHJCguhORdlE3-XIz/view?usp=drive_link' }
        ]
      },
      { 
        id: 'wm-s5', 
        title: 'Session 5: DEWATS: Decentralized Wastewater Treatment', 
        description: 'Introduction to the DEWATS approach, its principles, and its role in sustainable urban water management.', 
        icon: 'Filter',
        topics: [
          'Core Principles of DEWATS',
          'Scale of Application',
          'The Four Treatment Steps',
          'Economic Viability',
          'Regulatory Frameworks'
        ],
        resources: [
          { name: 'Study Material 5', url: 'https://drive.google.com/file/d/1hTyEAX-h0WeOBXWdHK8GlchhqsytlnX0/view?usp=drive_link' }
        ]
      },
      { 
        id: 'wm-s6', 
        title: 'Session 6: Assessment 1', 
        description: 'Test your knowledge on Sessions 1-5.', 
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      { 
        id: 'wm-s7', 
        title: 'Session 7: Planning for DEWATS Systems', 
        description: 'Technical planning and site selection for DEWATS.', 
        icon: 'Layout',
        topics: ['Site Selection', 'Planning Framework'],
        resources: [
          { name: 'Study Material 7', url: 'https://drive.google.com/file/d/1cAF8CKB1oNj6pru1sYoEDGn5FNvsD5Cf/view?usp=drive_link' }
        ]
      },
      { 
        id: 'wm-s8', 
        title: 'Session 8: Primary Treatment Technologies', 
        description: 'Sedimentation and physical treatment processes.', 
        icon: 'Zap',
        topics: ['Settling Tanks', 'Grit Removal'],
        resources: [
          { name: 'Study Material 8', url: 'https://drive.google.com/file/d/15LJYoQx0ClER7HDqiSOSi_Tqm96CeE-R/view?usp=drive_link' }
        ]
      },
      { 
        id: 'wm-s9', 
        title: 'Session 9: Secondary Treatment: Biological Processes', 
        description: 'Anaerobic and aerobic biological treatment.', 
        icon: 'Waves',
        topics: ['Anaerobic Filters', 'Baffled Reactors'],
        resources: [
          { name: 'Study Material 9', url: 'https://drive.google.com/file/d/1QKWzlKn1QMG1Q7kXZqId9HccvO754KdW/view?usp=drive_link' }
        ]
      },
      { 
        id: 'wm-s10', 
        title: 'Session 10: Tertiary Treatment & Disinfection', 
        description: 'Final polishing and pathogen removal.', 
        icon: 'Shield',
        topics: ['Chlorination', 'UV Treatment'],
        resources: [
          { name: 'Study Material 10', url: 'https://drive.google.com/file/d/1_4mcYIwMQmXo0nCUQk6CycM-YbVacUT3/view?usp=drive_link' }
        ]
      },
      { 
        id: 'wm-s11', 
        title: 'Session 11: Design of System Components', 
        description: 'Detailed design calculations for DEWATS modules.', 
        icon: 'PenTool',
        topics: ['Sizing Modules', 'Material Selection'],
        resources: [
          { name: 'Study Material 11', url: 'https://drive.google.com/file/d/1hxKM_tUL3TPkQc20QpB3oPPEZ93H3Fl_/view?usp=drive_link' }
        ]
      },
      { 
        id: 'wm-s12', 
        title: 'Session 12: Assessment 2', 
        description: 'Test your knowledge on Sessions 7-11.', 
        icon: 'Award',
        topics: ['MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      },
      { 
        id: 'wm-s13', 
        title: 'Session 13: Reuse and Resource Recovery', 
        description: 'Utilizing treated water and sludge for beneficial use.', 
        icon: 'FileText',
        topics: ['Irrigation Reuse', 'Nutrient Recovery'],
        resources: [
          { name: 'Study Material 13', url: 'https://drive.google.com/file/d/1krgVsrM8qhnDV-KtEdTfMoupmjC6sv8n/view?usp=drive_link' }
        ]
      },
      { 
        id: 'wm-s14', 
        title: 'Session 14: Case Studies in Wastewater Management', 
        description: 'Real-world examples of successful wastewater projects.', 
        icon: 'CheckCircle',
        topics: ['Urban Case Studies', 'Rural Implementations'],
        resources: [
          { name: 'Study Material 14', url: 'https://drive.google.com/file/d/1I6hyCH1cUFNrOJGMk0tMjngauaneA_JC/view?usp=drive_link' }
        ]
      },
      { 
        id: 'wm-s15', 
        title: 'Session 15: Future Trends: AI & Smart Monitoring', 
        description: 'Digital transformation in wastewater management.', 
        icon: 'Award',
        topics: ['Smart Sensors', 'AI Optimization'],
        resources: [
          { name: 'Study Material 15', url: 'https://drive.google.com/file/d/1-z3rGxc84Hpp0fGrZQQhMwNobC_5-0rZ/view?usp=drive_link' }
        ]
      },
      { 
        id: 'wm-s16', 
        title: 'Session 16: Policy and Governance', 
        description: 'Regulatory frameworks and institutional arrangements.', 
        icon: 'BookOpen',
        topics: ['Water Laws', 'Governance Models'],
        resources: [
          { name: 'Study Material 16', url: 'https://drive.google.com/file/d/1_-KeAVgaJg0XapI4H2o6ZoC-fPX9af5t/view?usp=drive_link' }
        ]
      },
      { 
        id: 'wm-s17', 
        title: 'Session 17: Community Engagement', 
        description: 'Involving stakeholders in sustainable water management.', 
        icon: 'Users',
        topics: ['Stakeholder Mapping', 'Public Awareness'],
        resources: [
          { name: 'Study Material 17', url: 'https://drive.google.com/file/d/1rvtqOIteDGi9D8OEYomwgK_K4lZ9bsLp/view?usp=drive_link' }
        ]
      },
      { 
        id: 'wm-s18', 
        title: 'Session 18: Assessment 3', 
        description: 'Final assessment for the module.', 
        icon: 'Award',
        topics: ['Final MCQ Test'],
        isAssessment: true,
        assessmentUrl: '#'
      }
    ],
    resources: [
      { name: 'Study Material 01_A', url: 'https://drive.google.com/file/d/1-JmufU4a3sIKu5abED660FTBytk0c5nB/view?usp=drive_link' },
      { name: 'Study Material 01_B', url: 'https://drive.google.com/file/d/1-1qbQr5y9PTL0_AfuwxEPlysyQUe8PA2/view?usp=drive_link' },
      { name: 'Study Material 01_C', url: 'https://drive.google.com/file/d/1SFvrUt4-2GDg1JnB42OFywb_ZqHVcX5R/view?usp=drive_link' },
      { name: 'DEWATS Planning Guide', url: '#' },
      { name: 'Water Resource Protection', url: '#' }
    ]
  },
  {
    id: 'warm-humid-climate',
    title: 'Warm and Humid Climate',
    description: 'Exploring climate-resilient vernacular architecture and construction technologies specifically for warm and humid regions.',
    category: 'Design',
    level: 'Climate Zone Basics',
    duration: '12 Hours',
    difficulty: 'Intermediate',
    image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '3 Sessions (120 mins each)',
      'Climate-Resilient Design Principles',
      'Coastal Construction Technologies',
      'North-East Vernacular Traditions'
    ],
    sessions: [
      {
        id: 'whc-s1',
        title: 'Session 1: Introduction to Climate-Resilient Vernacular Architecture in Warm & Humid Climates',
        description: 'Foundational concepts of resilience in warm and humid climatic zones.',
        icon: 'Video',
        topics: ['Resilience Principles', 'Climatic Determinants'],
        videoUrl: '',
        resources: [{ name: 'Video Presentation', url: '#' }]
      },
      {
        id: 'whc-s2',
        title: 'Session 2: Vernacular Construction Technologies of the Eastern & Western Coasts',
        description: 'Detailed study of coastal building traditions in India.',
        icon: 'Video',
        topics: ['Coastal Materials', 'Structural Systems'],
        videoUrl: '',
        resources: [{ name: 'Video Presentation', url: '#' }]
      },
      {
        id: 'whc-s3',
        title: 'Session 3: Vernacular Construction Technologies of the North-East',
        description: 'Exploring the unique building methods of North-Eastern India.',
        icon: 'Video',
        topics: ['Bamboo and Timber', 'Topographic Adaptation'],
        videoUrl: '',
        resources: [{ name: 'Video Presentation', url: '#' }]
      }
    ],
    resources: [
      { name: 'Warm & Humid Design Guide', url: '#' }
    ]
  },
  {
    id: 'hot-dry-climate',
    title: 'Hot and Dry Climate',
    description: 'Comprehensive analysis of India\'s climatic zones and vernacular structures in hot and dry regions like Rajasthan and Gujarat.',
    category: 'Design',
    level: 'Climate Zone Basics',
    duration: '20 Hours',
    difficulty: 'Intermediate',
    image: 'https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '5 Sessions (120 mins each)',
      'India\'s Climatic Zones',
      'Vernacular Structures of Rajasthan',
      'Vernacular Structures of Gujarat',
      'Regional Variations in MP and Maharashtra'
    ],
    sessions: [
      {
        id: 'hdc-s1',
        title: 'Session 1: UNDERSTANDING INDIA\'S CLIMATIC ZONES',
        description: 'Overview of the diverse climatic regions across the Indian subcontinent.',
        icon: 'Video',
        topics: ['Climatic Classification', 'Regional Characteristics'],
        videoUrl: 'https://drive.google.com/file/d/1zk7xnUzVJo5LEnFqOvAAg5-lYFwseUNE/view?usp=drive_link',
        resources: [{ name: 'Video Presentation', url: 'https://drive.google.com/file/d/1zk7xnUzVJo5LEnFqOvAAg5-lYFwseUNE/view?usp=drive_link' }]
      },
      {
        id: 'hdc-s2',
        title: 'Session 2: INTRODUCTION TO VERNACULAR STRUCTURES OF RAJASTHAN',
        description: 'Study of traditional building methods in the arid regions of Rajasthan.',
        icon: 'Video',
        topics: ['Stone Masonry', 'Passive Cooling'],
        videoUrl: '',
        resources: [{ name: 'Video Presentation', url: '#' }]
      },
      {
        id: 'hdc-s3',
        title: 'Session 3: INTRODUCTION TO VERNACULAR STRUCTURES OF GUJARAT',
        description: 'Exploring the vernacular architecture of Gujarat\'s hot and dry zones.',
        icon: 'Video',
        topics: ['Bhunga Houses', 'Courtyard Designs'],
        videoUrl: '',
        resources: [{ name: 'Video Presentation', url: '#' }]
      },
      {
        id: 'hdc-s4',
        title: 'Session 4: INTRODUCTION TO VERNACULAR STRUCTURES OF MADHYA PRADESH',
        description: 'Vernacular traditions in the central regions of India.',
        icon: 'Video',
        topics: ['Earth Construction', 'Climate Adaptation'],
        videoUrl: '',
        resources: [{ name: 'Video Presentation', url: '#' }]
      },
      {
        id: 'hdc-s5',
        title: 'Session 5: INTRODUCTION TO VERNACULAR STRUCTURES OF MAHARASHTRA',
        description: 'Study of traditional structures in Maharashtra\'s dry regions.',
        icon: 'Video',
        topics: ['Wada Architecture', 'Local Materials'],
        videoUrl: '',
        resources: [{ name: 'Video Presentation', url: '#' }]
      }
    ],
    resources: [
      { name: 'Hot & Dry Design Guide', url: '#' }
    ]
  },
  {
    id: 'composite-climate',
    title: 'Composite Climate',
    description: 'Advanced study of architectural responses to composite climatic zones, balancing diverse seasonal requirements.',
    category: 'Design',
    level: 'Climate Zone Basics',
    duration: '12 Hours',
    difficulty: 'Intermediate',
    image: 'https://images.unsplash.com/photo-1518005020250-6859b2827c17?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '3 Sessions (120 mins each)',
      'Seasonal Adaptation Strategies',
      'Material Performance in Variable Climates',
      'Vernacular Case Studies'
    ],
    sessions: [
      {
        id: 'cc-s1',
        title: 'Session 1',
        description: '',
        icon: 'Video',
        topics: ['Introduction to Composite Climate'],
        videoUrl: '',
        isAssessment: true,
        assessmentUrl: '',
        resources: [
          { name: 'Video Presentation', url: '#' },
          { name: 'Quiz', url: '#' }
        ]
      },
      {
        id: 'cc-s2',
        title: 'Session 2',
        description: '',
        icon: 'Video',
        topics: ['Design Strategies'],
        videoUrl: '',
        isAssessment: true,
        assessmentUrl: '',
        resources: [
          { name: 'Video Presentation', url: '#' },
          { name: 'Quiz', url: '#' }
        ]
      },
      {
        id: 'cc-s3',
        title: 'Session 3',
        description: '',
        icon: 'Video',
        topics: ['Case Studies'],
        videoUrl: '',
        isAssessment: true,
        assessmentUrl: '',
        resources: [
          { name: 'Video Presentation', url: '#' },
          { name: 'Quiz', url: '#' }
        ]
      }
    ],
    resources: [
      { name: 'Composite Climate Guide', url: '#' }
    ]
  },
  {
    id: 'cold-cloudy-climate',
    title: 'Cold and Cloudy Climate',
    description: 'Exploring vernacular and contemporary architectural solutions for cold and cloudy regions, focusing on thermal retention and daylighting.',
    category: 'Design',
    level: 'Climate Zone Basics',
    duration: '20 Hours',
    difficulty: 'Intermediate',
    image: 'https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '5 Sessions (120 mins each)',
      'Thermal Insulation Techniques',
      'Passive Solar Heating',
      'Daylighting in Cloudy Conditions'
    ],
    sessions: [
      {
        id: 'ccc-s1',
        title: 'Session 1',
        description: '',
        icon: 'Video',
        topics: ['Introduction to Cold & Cloudy Climate'],
        videoUrl: '',
        isAssessment: true,
        assessmentUrl: '',
        resources: [
          { name: 'Video Presentation', url: '#' },
          { name: 'Quiz', url: '#' }
        ]
      },
      {
        id: 'ccc-s2',
        title: 'Session 2',
        description: '',
        icon: 'Video',
        topics: ['Thermal Performance'],
        videoUrl: '',
        isAssessment: true,
        assessmentUrl: '',
        resources: [
          { name: 'Video Presentation', url: '#' },
          { name: 'Quiz', url: '#' }
        ]
      },
      {
        id: 'ccc-s3',
        title: 'Session 3',
        description: '',
        icon: 'Video',
        topics: ['Material Selection'],
        videoUrl: '',
        isAssessment: true,
        assessmentUrl: '',
        resources: [
          { name: 'Video Presentation', url: '#' },
          { name: 'Quiz', url: '#' }
        ]
      },
      {
        id: 'ccc-s4',
        title: 'Session 4',
        description: '',
        icon: 'Video',
        topics: ['Daylighting Strategies'],
        videoUrl: '',
        isAssessment: true,
        assessmentUrl: '',
        resources: [
          { name: 'Video Presentation', url: '#' },
          { name: 'Quiz', url: '#' }
        ]
      },
      {
        id: 'ccc-s5',
        title: 'Session 5',
        description: '',
        icon: 'Video',
        topics: ['Vernacular Examples'],
        videoUrl: '',
        isAssessment: true,
        assessmentUrl: '',
        resources: [
          { name: 'Video Presentation', url: '#' },
          { name: 'Quiz', url: '#' }
        ]
      }
    ],
    resources: [
      { name: 'Cold & Cloudy Design Guide', url: '#' }
    ]
  },
  {
    id: 'moderate-temperate-climate',
    title: 'Moderate/ Temperate',
    description: 'Study of architecture in moderate and temperate climates, emphasizing natural ventilation and indoor-outdoor connectivity.',
    category: 'Design',
    level: 'Climate Zone Basics',
    duration: '12 Hours',
    difficulty: 'Intermediate',
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '3 Sessions (120 mins each)',
      'Natural Ventilation Principles',
      'Indoor-Outdoor Integration',
      'Temperate Zone Materials'
    ],
    sessions: [
      {
        id: 'mtc-s1',
        title: 'Session 1',
        description: '',
        icon: 'Video',
        topics: ['Introduction to Moderate Climate'],
        videoUrl: '',
        isAssessment: true,
        assessmentUrl: '',
        resources: [
          { name: 'Video Presentation', url: '#' },
          { name: 'Quiz', url: '#' }
        ]
      },
      {
        id: 'mtc-s2',
        title: 'Session 2',
        description: '',
        icon: 'Video',
        topics: ['Ventilation Strategies'],
        videoUrl: '',
        isAssessment: true,
        assessmentUrl: '',
        resources: [
          { name: 'Video Presentation', url: '#' },
          { name: 'Quiz', url: '#' }
        ]
      },
      {
        id: 'mtc-s3',
        title: 'Session 3',
        description: '',
        icon: 'Video',
        topics: ['Case Studies'],
        videoUrl: '',
        isAssessment: true,
        assessmentUrl: '',
        resources: [
          { name: 'Video Presentation', url: '#' },
          { name: 'Quiz', url: '#' }
        ]
      }
    ],
    resources: [
      { name: 'Moderate Climate Guide', url: '#' }
    ]
  },
  {
    id: 'architects-compass',
    title: "Architect's Compass",
    description: "A comprehensive guide to navigating the professional and academic landscape of architecture, from foundational principles to advanced practice.",
    category: 'Theory',
    level: 'SYNAPSE',
    duration: '45 Hours',
    difficulty: 'Intermediate',
    image: 'https://images.unsplash.com/photo-1503387762-592dee58c460?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '18 Sessions (150 mins each)',
      'Professional Practice Standards',
      'Design Methodology',
      'Career Path Navigation'
    ],
    sessions: Array.from({ length: 18 }).map((_, i) => ({
      id: `ac-s${i + 1}`,
      title: `Session ${i + 1}: ${
        i === 0 ? 'Introduction to the Compass' :
        i === 17 ? 'Final Professional Portfolio' :
        i % 6 === 5 ? 'Progress Assessment' :
        `Advanced Topic ${i + 1}`
      }`,
      description: i % 6 === 5 ? 'Comprehensive review of previous sessions.' : 'Deep dive into architectural inquiry and professional standards.',
      icon: i % 6 === 5 ? 'Award' : 'BookOpen',
      topics: i % 6 === 5 ? ['MCQ Test'] : ['Professional Standards', 'Design Inquiry', 'Technical Integration'],
      isAssessment: i % 6 === 5,
      assessmentUrl: i % 6 === 5 ? '#' : undefined
    })),
    resources: [
      { name: 'Professional Practice Handbook', url: '#' },
      { name: 'Design Inquiry Framework', url: '#' }
    ]
  },
  {
    id: 'thesis-masterclass',
    title: 'Thesis Masterclass',
    description: 'Master the art of architectural thesis, from topic selection and research methodology to final presentation and defense.',
    category: 'Theory',
    level: 'SYNAPSE',
    duration: '20 Hours',
    difficulty: 'Advanced',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=800&h=600',
    content: [
      '7 Sessions (180 mins each)',
      'Research Methodology',
      'Thesis Statement Development',
      'Presentation Techniques'
    ],
    sessions: Array.from({ length: 7 }).map((_, i) => ({
      id: `tm-s${i + 1}`,
      title: `Session ${i + 1}: ${
        i === 0 ? 'Thesis Foundation' :
        i === 6 ? 'Final Defense Preparation' :
        i === 3 ? 'Mid-term Review' :
        `Thesis Development Phase ${i}`
      }`,
      description: i === 3 ? 'Mid-point assessment of thesis progress.' : 'Intensive workshop on architectural research and design synthesis.',
      icon: i === 3 ? 'Award' : 'Rocket',
      topics: i === 3 ? ['Progress Review'] : ['Research Methods', 'Site Analysis', 'Program Formulation'],
      isAssessment: i === 3,
      assessmentUrl: i === 3 ? '#' : undefined
    })),
    resources: [
      { name: 'Thesis Research Guide', url: '#' },
      { name: 'Presentation Templates', url: '#' }
    ]
  }
];
