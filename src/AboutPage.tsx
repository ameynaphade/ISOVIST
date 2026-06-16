import React from 'react';
import { Users, Target, Rocket, Award, GraduationCap } from 'lucide-react';
import { motion } from 'motion/react';

const AboutPage = () => {
  const getDriveUrl = (id: string) => id ? `https://drive.google.com/thumbnail?id=${id}&sz=w1000` : "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400&h=500";

  const fallbackPerson = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400&h=500";
  const fallbackLogo = "https://images.unsplash.com/photo-1599305090598-fe179d501c27?auto=format&fit=crop&q=80&w=400&h=400";

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>, fallback: string) => {
    e.currentTarget.src = fallback;
  };

  const coreFaculty = [
    {
      name: "Prof. Archana Gaikwad",
      position: "Environment Planning (CEPT)",
      photo: getDriveUrl("1tOat7AfSvGIBVtPi2Txlvm45atetMnyf"),
      bio: "Specialist in environmental planning and sustainable urban development with a focus on CEPT methodologies."
    },
    {
      name: "Dr. Priya Bangle",
      position: "Professor, M.Arch. SA",
      photo: getDriveUrl("1vU-nPjta2QNu0AWLw_egGT03FpNsP3Md"),
      bio: "Expert in sustainable architecture research and advanced building performance metrics."
    },
    {
      name: "Ar. Aditi Lanke",
      position: "HOD, Associate Professor, M.Arch. SA",
      photo: getDriveUrl("1Q_X2UiAuoS7mkbTeN49rh_lax9PFvKCQ"),
      bio: "Leading the department with a focus on climate-responsive design and academic excellence."
    },
    {
      name: "Ar. Amey Naphade",
      position: "Assistant Professor, M.Arch. SA",
      photo: getDriveUrl("14P-_7y4gG49-ld477uWylsmumBok01qd"),
      bio: "Researcher in innovative building technologies and sustainable material applications."
    }
  ];

  const [students, setStudents] = React.useState([
    { name: "Suyash Borse", brief: "Specialized in Wastewater Management systems and DEWATS planning.", photo: getDriveUrl("1vKet79CAKgtCkm3ha2qCxLiMYEiOj4gs") },
    { name: "Atul Chad", brief: "Focused on Solar Passive Design and thermal comfort simulations.", photo: getDriveUrl("1suLEmrWlYMEJ4wHkr2Fpw_icDjGUQNeo") },
    { name: "Rushikesh Chavan", brief: "Expert in Sustainable Materials and Life Cycle Assessment.", photo: getDriveUrl("18jQFyJJLnCwHBYeh2AHNylL1VArqD1uF") },
    { name: "Priyanka Oundhkar", brief: "Developed modules for Urban Ecology and Biodiversity conservation.", photo: getDriveUrl("1Gr2KZDp-pd-4shSfzhlQOsgl4E0tVEqh") },
    { name: "Sai Pawar", brief: "Researched circular economy models for construction waste.", photo: getDriveUrl("1tid1zRwo5uazcrUQmzICo2X3xYFXo0Mk") },
    { name: "Omkar Salkar", brief: "Integrated AI and smart monitoring into wastewater modules.", photo: getDriveUrl("1n4tRH2EubKTRpLVBJxsyJaj04B5yAyDX") },
    { name: "Sawni Mukharjee", brief: "Focused on policy frameworks and national water standards.", photo: getDriveUrl("1ZICv1EhEuveWimtY7xtRbvCbwEb226p9") },
    { name: "Mitali Shah", brief: "Specialized in hydraulic calculations for decentralized systems.", photo: getDriveUrl("151SkbfCYr2kCHVVSscbEakjIx32KcBB7") },
    { name: "Swapnita Shinde", brief: "Developed case studies for successful sustainable interventions.", photo: getDriveUrl("1R-ZNdMvD0pSAXK8N3BevfRTgcSCGvJI8") },
    { name: "Mahidhar Tanguturu", brief: "Focused on the Energy-Water nexus and regional water disparities.", photo: getDriveUrl("1aSa-8qxy8_g47gfPgOXk2kl-lSoR6r1O") }
  ]);

  return (
    <div className="pt-48 pb-32 px-6 max-w-7xl mx-auto relative overflow-hidden">
      <div className="subtle-blob top-[-10%] right-[-5%] animate-pulse-soft" />
      <div className="subtle-blob bottom-[-10%] left-[-5%] animate-pulse-soft" style={{ animationDelay: '2s' }} />

      {/* Vision Section */}
      <motion.section 
        className="mb-32 text-center relative z-10"
      >
        <div className="flex flex-col items-center mb-12">
          <motion.div 
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="bg-white dark:bg-[#242424] p-6 rounded-sm shadow-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 mb-8"
          >
            <img 
              src="https://drive.google.com/thumbnail?id=1qeoe9HcG0DJpknQReq4toV40NTMBnDze&sz=w1000" 
              alt="BVDU Logo" 
              className="h-24 w-auto object-contain"
              referrerPolicy="no-referrer"
              onError={(e) => handleImageError(e, fallbackLogo)}
            />
          </motion.div>
          <div className="inline-flex items-center gap-2 px-4 py-1 bg-[#A9B388]/10 rounded-sm border border-[#A9B388]/20">
            <Target className="w-3 h-3 text-[#A9B388]" />
            <span className="text-[9px] font-black uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED]">Our Vision</span>
          </div>
        </div>
        <h1 className="text-2xl md:text-3xl font-display font-extrabold tracking-tight text-[#3C3633] dark:text-[#F5F2ED] mb-2 uppercase leading-tight">
          Bharati Vidyapeeth (Deemed to be) University <br /> College of Architecture, Pune
        </h1>
        <h2 className="text-5xl md:text-8xl font-display font-black tracking-tighter text-[#A9B388] mb-8 uppercase leading-[0.85]">
          M.Arch. <span className="font-serif italic uppercase">SUSTAINABLE</span> Architecture
        </h2>
        <p className="text-lg text-[#3C3633]/60 dark:text-[#F5F2ED]/60 max-w-2xl mx-auto leading-relaxed font-medium">
          To lead the global transition towards a sustainable built environment through rigorous research, 
          innovative design thinking, and a deep commitment to ecological restoration and social equity.
        </p>
      </motion.section>

      {/* Principal Section */}
      <motion.section 
        className="mb-32 relative z-10"
      >
        <div className="bg-white dark:bg-[#242424] p-8 md:p-12 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm">
          <div className="flex flex-col md:flex-row gap-12 items-center">
            <div className="w-64 h-80 rounded-sm overflow-hidden flex-shrink-0 shadow-xl">
              <img 
                src={getDriveUrl("1ngtoYefARE393jhbaAkUMK1DUskKR9dX")} 
                alt="Principal"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={(e) => handleImageError(e, fallbackPerson)}
              />
            </div>
            <div className="text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1 bg-[#A9B388]/10 rounded-sm mb-6 border border-[#A9B388]/20">
                <Award className="w-3 h-3 text-[#A9B388]" />
                <span className="text-[9px] font-black uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED]">Principal</span>
              </div>
              <h2 className="text-4xl md:text-6xl font-display font-black tracking-tighter text-[#3C3633] dark:text-[#F5F2ED] uppercase mb-4">Prof. Dr. Kavita Murugkar</h2>
              <p className="text-lg text-[#3C3633]/60 dark:text-[#F5F2ED]/60 font-display font-bold uppercase tracking-[0.2em] mb-6">Principal, BVDUCOA Pune</p>
              <p className="text-xl text-[#3C3633]/80 dark:text-[#F5F2ED]/80 leading-relaxed font-serif italic max-w-2xl">
                "Leading the institution with a vision for excellence in architectural education and sustainable practices. 
                Her leadership fosters an environment of research-driven design and academic rigor."
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Faculty Section */}
      <section className="mb-32 relative z-10">
        <div className="flex items-center gap-4 mb-12">
          <div className="w-12 h-12 bg-[#3C3633] rounded-sm flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-[#F5F2ED]" />
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-[#3C3633] dark:text-[#F5F2ED] uppercase">Core Faculty</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {coreFaculty.map((faculty, index) => (
            <motion.div 
              key={index}
              className="group bg-white dark:bg-[#242424] p-6 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 hover:border-[#A9B388] transition-all"
            >
              <div className="aspect-[4/5] rounded-sm overflow-hidden bg-[#F5F2ED] dark:bg-[#1A1A1A] mb-6">
                <img 
                  src={faculty.photo} 
                  alt={faculty.name}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                  referrerPolicy="no-referrer"
                  onError={(e) => handleImageError(e, fallbackPerson)}
                />
              </div>
              <h3 className="text-lg font-black text-[#3C3633] dark:text-[#F5F2ED] mb-1">{faculty.name}</h3>
              <p className="text-[9px] font-black text-[#A9B388] uppercase mb-4 tracking-widest">{faculty.position}</p>
              <p className="text-xs text-[#3C3633]/60 dark:text-[#F5F2ED]/60 leading-relaxed font-medium">{faculty.bio}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Mentor Section */}
      <section className="mb-32 relative z-10">
        <div className="bg-[#3C3633] p-8 md:p-10 rounded-sm text-[#F5F2ED]">
          <div className="flex flex-col md:flex-row gap-8 items-center">
            <div className="w-64 h-64 rounded-sm overflow-hidden flex-shrink-0 border border-[#F5F2ED]/10">
              <img 
                src={getDriveUrl("14P-_7y4gG49-ld477uWylsmumBok01qd")} 
                alt="Faculty Mentor"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={(e) => handleImageError(e, fallbackPerson)}
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1 bg-[#F5F2ED]/10 rounded-sm mb-4 border border-[#F5F2ED]/10">
                <Award className="w-3 h-3 text-[#A9B388]" />
                <span className="text-[9px] font-black uppercase tracking-widest">Faculty Mentor</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-display font-black tracking-tighter uppercase mb-4">Ar. Amey Naphade</h2>
              <p className="text-2xl md:text-3xl text-[#F5F2ED]/90 font-serif italic leading-tight max-w-2xl">
                "The Self-Learning Modules (SLMs) are a testament to our students' dedication to democratizing 
                sustainable knowledge. This project bridges the gap between complex research and practical application."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Student Creators Section */}
      <section className="mb-32 relative z-10">
        <div className="flex items-center gap-4 mb-12">
          <div className="w-12 h-12 bg-[#3C3633] rounded-sm flex items-center justify-center">
            <Users className="w-6 h-6 text-[#F5F2ED]" />
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-[#3C3633] dark:text-[#F5F2ED] uppercase">Student Creators</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {students.map((student, index) => (
            <motion.div 
              key={index}
              className="group flex flex-col bg-white dark:bg-[#242424] rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 hover:border-[#A9B388] transition-all overflow-hidden"
            >
              <div className="w-full aspect-[4/5] overflow-hidden">
                {student.photo ? (
                  <img 
                    src={student.photo} 
                    alt={student.name}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                    referrerPolicy="no-referrer"
                    onError={(e) => handleImageError(e, fallbackPerson)}
                  />
                ) : (
                  <div className="w-full h-full bg-[#F5F2ED] dark:bg-[#1A1A1A] flex items-center justify-center">
                    <Users className="w-12 h-12 text-[#3C3633]/10 dark:text-[#F5F2ED]/10" />
                  </div>
                )}
              </div>
              <div className="p-6">
                <h3 className="text-sm font-black text-[#3C3633] dark:text-[#F5F2ED] mb-2 uppercase tracking-tight">{student.name}</h3>
                <p className="text-[11px] text-[#3C3633]/60 dark:text-[#F5F2ED]/60 leading-relaxed font-medium">{student.brief}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Future Agenda Section */}
      <section className="border-t border-[#3C3633]/10 pt-24 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1 bg-[#A9B388]/10 rounded-sm border border-[#A9B388]/20 mb-8">
            <Rocket className="w-3 h-3 text-[#A9B388]" />
            <span className="text-[9px] font-black uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED]">Future Agenda</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-[#3C3633] dark:text-[#F5F2ED] uppercase mb-12">Project Roadmap</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {[
              { id: '01', title: 'Library Expansion', desc: 'Developing 20+ new modules covering Net-Zero Energy, Circular Economy, and Biomimicry.' },
              { id: '02', title: 'Interactive Sims', desc: 'Integrating real-time building performance simulation tools directly into the interface.' },
              { id: '03', title: 'Global Collab', desc: 'Partnering with international sustainability institutes for global case studies and certifications.' }
            ].map((item, i) => {
              return (
                <motion.div 
                  key={i}
                  whileHover={{ y: -4 }}
                  className="p-6 bg-white dark:bg-[#242424] rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 hover:border-[#A9B388] transition-all"
                >
                  <span className="text-3xl font-black text-[#3C3633]/10 dark:text-[#F5F2ED]/10 mb-4 block">{item.id}</span>
                  <h4 className="font-black uppercase text-sm mb-2 text-[#3C3633] dark:text-[#F5F2ED]">{item.title}</h4>
                  <p className="text-xs text-[#3C3633]/60 dark:text-[#F5F2ED]/60 font-medium leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
