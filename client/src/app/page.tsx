'use client';

import Link from 'next/link';
import { ArrowRight, Zap, Shield, GitBranch, Cpu, Layers, Activity } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 font-sans text-slate-50 selection:bg-blue-500/30">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-950 to-slate-950" />
      
      <Navbar />

      <main className="flex-grow pt-24 md:pt-32">
        {/* HERO SECTION */}
        <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto mb-24 lg:mb-32">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Text */}
            <div className="flex flex-col items-center lg:items-start text-center lg:text-left space-y-8">
              <div className="inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-sm font-medium text-blue-400 backdrop-blur-xl">
                <span className="flex h-2 w-2 rounded-full bg-blue-500 mr-2 animate-pulse"></span>
                v2.0 is now live
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-slate-400 pb-2">
                Build Smarter Workflows <br className="hidden lg:block"/> Powered by AI
              </h1>
              
              <p className="text-lg sm:text-xl text-slate-400 max-w-2xl lg:max-w-xl leading-relaxed">
                Design, version, and execute complex workflows visually with real-time monitoring and enterprise-grade reliability.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <Link href="/auth/register" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto shadow-blue-500/25 shadow-lg group">
                    Get Started 
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
                <Link href="#preview" className="w-full sm:w-auto">
                   <Button variant="outline" size="lg" className="w-full sm:w-auto hover:bg-slate-800/50 backdrop-blur-sm">
                    View Demo
                   </Button>
                </Link>
              </div>
            </div>

            {/* Right Column: Visual Mock */}
            <div className="relative w-full max-w-[600px] lg:max-w-none mx-auto">
              <div className="absolute -inset-4 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur-2xl opacity-20 animate-pulse"></div>
              <div className="relative rounded-xl border border-white/10 bg-slate-900/40 backdrop-blur-xl shadow-2xl overflow-hidden aspect-video group">
                 {/* Mock UI Header */}
                 <div className="h-10 border-b border-white/5 bg-white/5 px-4 flex items-center gap-2">
                    <div className="flex gap-1.5">
                       <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                       <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                       <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                    </div>
                    <div className="ml-4 h-4 w-32 rounded-full bg-white/10"></div>
                 </div>
                 {/* Mock UI Canvas */}
                 <div className="p-8 relative h-full w-full">
                    {/* Node 1 */}
                    <div className="absolute top-1/4 left-1/4 transform -translate-x-1/2 -translate-y-1/2 p-4 rounded-lg border border-blue-500/50 bg-slate-800/80 w-48 shadow-lg shadow-blue-500/10">
                        <div className="flex items-center gap-3 mb-2">
                            <Zap className="h-5 w-5 text-blue-400" />
                            <div className="h-3 w-20 bg-slate-600 rounded"></div>
                        </div>
                        <div className="h-2 w-full bg-slate-700 rounded mb-1.5"></div>
                        <div className="h-2 w-2/3 bg-slate-700 rounded"></div>
                    </div>

                    {/* Connection Line */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none">
                        <path d="M 180 150 C 250 150 350 250 420 250" fill="none" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4"/>
                    </svg>

                     {/* Node 2 */}
                    <div className="absolute top-1/2 left-2/3 transform -translate-x-1/2 -translate-y-1/2 p-4 rounded-lg border border-purple-500/50 bg-slate-800/80 w-48 shadow-lg shadow-purple-500/10">
                        <div className="flex items-center gap-3 mb-2">
                            <Cpu className="h-5 w-5 text-purple-400" />
                            <div className="h-3 w-20 bg-slate-600 rounded"></div>
                        </div>
                        <div className="h-2 w-full bg-slate-700 rounded mb-1.5"></div>
                        <div className="h-2 w-2/3 bg-slate-700 rounded"></div>
                    </div>

                     {/* Cursor Mock */}
                     <div className="absolute top-[60%] left-[60%] transform translate-x-2 translate-y-2 pointer-events-none">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-white drop-shadow-md">
                           <path d="M3 3L10.07 19.97L12.58 12.58L19.97 10.07L3 3Z" fill="white" stroke="black" strokeWidth="1.5" strokeLinejoin="round"/>
                        </svg>
                     </div>
                 </div>
              </div>
            </div>

          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section className="py-24 bg-slate-900/30 border-y border-white/5 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400 mb-4">
                Automate in 3 Simple Steps
              </h2>
              <p className="text-slate-400 max-w-2xl mx-auto">
                Go from idea to execution in minutes with our intuitive visual builder.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8 relative">
               {/* Connecting Line (Desktop) */}
               <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-blue-500/0 via-blue-500/20 to-blue-500/0"></div>

              {[
                { title: 'Design Visually', desc: 'Drag and drop nodes to create complex workflows.', icon: Layers },
                { title: 'Connect Logic', desc: 'Integrate APIs, AI agents, and custom scripts.', icon: GitBranch },
                { title: 'Run & Monitor', desc: 'Execute in real-time with full observability.', icon: Activity },
              ].map((step, idx) => (
                <div key={idx} className="relative flex flex-col items-center text-center group">
                  <div className="w-24 h-24 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center mb-6 shadow-xl relative z-10 group-hover:border-blue-500/50 transition-colors">
                     <div className="absolute inset-0 bg-blue-500/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                     <step.icon className="h-10 w-10 text-slate-400 group-hover:text-blue-400 transition-colors" />
                     <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-sm font-black text-slate-500">
                        {idx + 1}
                     </div>
                  </div>
                  <h3 className="text-xl font-bold text-slate-200 mb-3">{step.title}</h3>
                  <p className="text-slate-400 leading-relaxed max-w-xs">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* KEY FEATURES GRID */}
        <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-100 mb-6">
                 Enterprise-Grade Capabilities
              </h2>
           </div>
           
           <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                 { title: "Visual Builder", desc: "No-code interface for complex logic.", icon: Layers },
                 { title: "Version Control", desc: "Immutable execution history & rollbacks.", icon: GitBranch },
                 { title: "Real-time Monitoring", desc: "Live status updates and logs.", icon: Activity },
                 { title: "RBAC Security", desc: "Granular permissions for teams.", icon: Shield },
                 { title: "Custom Nodes", desc: "Extend with TypeScript or Python.", icon: Cpu },
                 { title: "AI Integration", desc: "Native support for LLM agents.", icon: Zap },
              ].map((feature, i) => (
                 <Card key={i} className="hover:-translate-y-1 hover:border-blue-500/30 transition-all duration-300 group">
                    <feature.icon className="h-8 w-8 text-blue-500 mb-4 group-hover:scale-110 transition-transform" />
                    <h3 className="text-lg font-semibold text-slate-200 mb-2">{feature.title}</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
                 </Card>
              ))}
           </div>
        </section>

        {/* WORKFLOW PREVIEW SECTION */}
        <section id="preview" className="py-24 bg-slate-900/20">
           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-2 md:p-4 shadow-2xl">
                 <div className="aspect-[16/9] w-full rounded-xl bg-slate-900/80 border border-white/5 flex items-center justify-center relative overflow-hidden group">
                    {/* Placeholder for actual screenshot */}
                    <div className="absolute inset-0 bg-grid-slate-800/[0.2] bg-[bottom_1px_center]"></div>
                    <div className="text-center z-10 p-8">
                        <div className="inline-flex rounded-full bg-slate-800 p-4 mb-4 border border-white/10 shadow-xl group-hover:scale-105 transition-transform duration-500">
                           <Layers className="h-12 w-12 text-blue-400" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-300">Application Dashboard</h3>
                        <p className="text-slate-500 mt-2">Full screenshot placeholder</p>
                    </div>
                 </div>
              </div>
           </div>
        </section>

        {/* CTA SECTION */}
        <section className="py-24 px-4 sm:px-6 lg:px-8">
           <div className="max-w-4xl mx-auto">
              <Card variant="glass" className="text-center py-16 px-8 relative overflow-hidden border-blue-500/20">
                 <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500"></div>
                 <div className="absolute -top-[100px] left-[50%] -translate-x-1/2 w-[300px] h-[300px] bg-blue-500/20 rounded-full blur-[100px]"></div>
                 
                 <div className="relative z-10">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                       Ready to automate your workflows?
                    </h2>
                    <p className="text-slate-400 text-lg mb-8 max-w-xl mx-auto">
                       Join thousands of developers building the future of automation.
                    </p>
                    <Link href="/auth/register">
                       <Button size="lg" className="shadow-xl shadow-blue-500/20">
                          Get Started Today
                       </Button>
                    </Link>
                 </div>
              </Card>
           </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
