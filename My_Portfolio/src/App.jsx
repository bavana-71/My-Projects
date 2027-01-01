import React, { useEffect, useRef, useState } from 'react';
import Robot3D from './Robot3D';

const MAIL = 'bavanakarupusamy@gmail.com';
// Paste the access key that web3forms.com emails to you (it is safe to keep in this file)
const WEB3FORMS_KEY = '396b1c48-294a-4fa7-ac99-1810e6d2a412';
// PASTE YOUR LINKS HERE
const LINKS = {
  GitHub: 'https://github.com/bavana-71',
  LinkedIn: 'https://www.linkedin.com/in/bavana-karuppusamy-393a2a394',
  Resume: '/resume.pdf' // put resume.pdf inside the "public" folder
};

const STATS = [['6+', 'Competition wins'], ['2', 'Finals shortlists'], ['20+', 'Events actively participated'], ['9.25', 'CGPA out of 10']];
// Screenshots go in the "public" folder. Replace the repo links with yours.
const PROJECTS = [
  { title: 'AI Chatbot for VCETians', line: 'Ask once. Find everything.', body: 'Helps students find rooms, the cafeteria and club updates in one chat.',
    image: '/chatbot.png', repo: 'https://github.com/bavana-71/My-Projects/tree/main/VCET%20L-Block%20Chatbot', demo: '',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'Express.js', 'JSON', 'CORS', 'dotenv', 'npm'] },
  { title: 'Smart Campus Resource Booking', line: 'No double-booked halls. Just open slots.', body: 'Conflict-free booking for labs, halls and the auditorium.',
    image: '/booking.png', repo: 'https://github.com/bavana-71/My-Projects/tree/main/Smart-Campus%20Booking', demo: '',
    tech: ['React.js', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'REST APIs', 'JSON'],
    tools: 'VS Code, npm, Git, GitHub' },
  { title: 'National Land Acquisition & Management System', line: 'Every parcel mapped. Every milestone visible.', body: 'A portal for transparent parcel verification and records.',
       image: '/land.png', repo: 'https://github.com/bavana-71/My-Projects/tree/main/Land_Acquisition_Management', demo: '',
        tech: ['React.js', 'Vite', 'React Router', 'Leaflet', 'Recharts', 'Axios', 'Node.js', 'Express.js', 'Prisma', 'JWT', 'Zod', 'REST APIs'] }
];
const SKILLS = [['Programming', 'Java, C, C++'], ['Web', 'HTML, JavaScript, React.js, Next.js, Node.js'], ['Database', 'MongoDB, MySQL'], ['Tools and deployment', 'Git, GitHub, n8n, Vercel, Render']];
const JOURNEY = [
  ['NISAR Launch – Space Quiz Selection', 'Won the chance to witness the launch live at Satish Dhawan Space Centre, Sriharikota, Andhra Pradesh, India, along with my first ever flight journey.'],
  ['6+ competition wins', 'Across paper presentations, coding and innovation events.'],
  ['2 finals shortlists', 'Reached the final round with working prototypes.'],
  ['20+ events', 'Actively participated through the year.'],
  ['IDEA FEST’26 – First Place', 'Built a voice recognition chatbot for my college’s L Block.'],
  ['SYNERGIA’26 – First Place', 'Paper presentation.'],
  ['Zentro’26 – Winner', 'Paper presentation on Retrieval-Augmented Generation (RAG).'],
  ['APTURA – Third Place', 'Code Carnival.'],
  ['PyMentor, Club PyLamp', 'Stepped out of my comfort zone and developed communication, planning and teamwork skills through club activities.']
];

const CSS = `
body{margin:0;background:#060605}
.pf{background:#060605;color:#F6F2EA;font-family:system-ui,sans-serif;min-height:100vh;line-height:1.6}
.pf *{box-sizing:border-box}
.wrap{max-width:1040px;margin:0 auto;padding:16px 16px 48px}
.pf nav{display:flex;flex-wrap:wrap;gap:16px;align-items:center}
.pf nav strong{margin-right:auto}
.pf button{font:inherit;cursor:pointer}
.link{background:none;border:0;color:#A69E90}
.gold{color:#EBD085;font-family:Georgia,serif;font-style:italic}
.pf h1{font-size:clamp(38px,7vw,76px);line-height:1.05;margin:48px 0 8px}
.pf p{color:#A69E90;margin:8px 0}
.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.rounded-2xl{border:1px solid #2d2615;background:#0F0D0A;padding:22px;border-radius:20px}
.text-2xl{display:block;width:fit-content;transform-origin:left;font-size:58px;font-weight:700;color:#EBD085}
.count{display:block;width:fit-content;font-size:44px;font-weight:700;color:#EBD085}
.lang{width:100%;max-width:270px;justify-self:center;display:flex;flex-direction:column;align-items:center;text-align:center;padding:14px 10px;border:1px solid #D4AF37;border-radius:20px;background:linear-gradient(160deg,#2a210c,#0F0D0A);box-shadow:0 0 28px rgba(212,175,55,.2)}
.lang .script{font-size:24px;color:#F6E2A3}
.lang strong{font-size:17px;color:#fff}
.lang span{white-space:pre-line;margin-top:6px;background:#D4AF37;color:#060605;font-weight:700;border-radius:14px;padding:4px 12px;font-size:13px}
.hire{display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;margin:20px 0;padding:20px 22px;border:1px solid #D4AF37;border-radius:20px;background:linear-gradient(120deg,#2a210c,#0F0D0A)}
.hire>div:first-child{flex:1 1 300px}
.hire strong{font-size:19px;color:#F6E2A3}
.actions{display:flex;flex-direction:column;align-items:center;gap:6px}
.win{text-align:center;margin-bottom:16px;padding:30px 16px;border:1px solid #4a3c17;border-radius:20px;background:#0F0D0A}
.win h3{font-size:24px;margin:0}
.win .prize{margin:0 auto;transform-origin:center;font-size:clamp(44px,8vw,72px);line-height:1.25;color:#F6E2A3}
.pf nav{position:sticky;top:0;z-index:5;background:rgba(6,6,5,.92);padding:10px 0}
.pf section{scroll-margin-top:70px}
.chip{color:#F6E2A3;border:1px solid #4a3c17;border-radius:99px;padding:4px 14px;text-decoration:none;font-size:14px}
.chip:hover{background:#D4AF37;color:#060605}
.status{display:inline-flex;align-items:center;gap:8px;margin-top:32px;font-size:14px;color:#CFC6B4;border:1px solid #2d2615;border-radius:99px;padding:5px 14px}
.status i{width:8px;height:8px;border-radius:50%;background:#34d399;animation:live 1.8s infinite}
@keyframes live{0%{box-shadow:0 0 0 0 rgba(52,211,153,.7)}100%{box-shadow:0 0 0 9px rgba(52,211,153,0)}}
.rounded-2xl:hover,.win:hover{border-color:#8a7025;background:radial-gradient(260px circle at var(--mx) var(--my),#2a210c,#0F0D0A 70%)}
.progress{position:fixed;top:0;left:0;right:0;height:3px;background:#D4AF37;transform-origin:left;z-index:10;animation:grow linear;animation-timeline:scroll()}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
#hero .grid{margin-top:20px}
.text-2xl,.count{line-height:1.2!important;margin-bottom:10px}
.count.prize{font-size:36px}
.project{display:flex;flex-direction:column;gap:6px}
.shot{position:relative;aspect-ratio:16/10;border-radius:12px;overflow:hidden;display:grid;place-items:center;text-align:center;padding:16px;background:linear-gradient(135deg,#2a210c,#121009);color:#EBD085;font:italic 20px Georgia,serif}
.shot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.tags span{font-size:12px;border:1px solid #3a2f14;border-radius:99px;padding:2px 10px;color:#CFC6B4}
.links{display:flex;gap:8px;margin-top:auto;padding-top:12px}
.timeline{position:relative;margin-top:28px;padding-left:30px}
.timeline::before{content:'';position:absolute;left:5px;top:6px;bottom:6px;width:2px;background:linear-gradient(#F6E2A3,#8a7025);transform-origin:top;animation:fill linear both;animation-timeline:view();animation-range:entry 20% cover 70%}
@keyframes fill{from{transform:scaleY(0)}to{transform:scaleY(1)}}
.timeline .row{position:relative;border:0;padding:0 0 26px}
.timeline .row::before{content:'';position:absolute;left:-30px;top:8px;width:12px;height:12px;border-radius:50%;background:#D4AF37;box-shadow:0 0 0 4px #2a210c}
.timeline h3,.timeline p{margin:0}
.pf{overflow-x:clip;overflow-wrap:anywhere}
@media(max-width:600px){.pf nav{position:static}}
.pf #hero{position:relative;text-align:center;padding:24px 0 8px}
#hero .status{margin-top:12px}
.stars{position:absolute;inset:0 0 40% 0;pointer-events:none;opacity:.6;background-image:radial-gradient(1.5px 1.5px at 20px 30px,#F6E2A3,transparent),radial-gradient(1px 1px at 90px 120px,#F6E2A3,transparent),radial-gradient(2px 2px at 160px 70px,#D4AF37,transparent);background-size:190px 170px;animation:drift 14s linear infinite;-webkit-mask-image:linear-gradient(#000,transparent);mask-image:linear-gradient(#000,transparent)}
@keyframes drift{to{background-position:190px 340px}}
.hello{margin-top:28px;color:#A69E90;font-size:18px}
.name{font:700 clamp(48px,10vw,104px)/1.15 Georgia,serif;color:#F6E2A3;text-shadow:0 0 36px rgba(212,175,55,.45)}
.pf #hero h1{font-size:clamp(24px,3.6vw,38px);margin:8px auto;position:relative}
.pf .about{max-width:620px;margin:8px auto}
.cta{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin:20px 0 8px;position:relative}
.chip.big{padding:11px 24px;font-size:16px}
#hero .grid{text-align:left}
.pf h2.small{font-size:26px}
.rounded-2xl.award{max-width:640px;padding:16px 20px;display:flow-root}
.award h3{margin:0;font-size:17px}
.pf .award p{margin:4px 0;font-size:14px}
.award .count.prize{font-size:26px;margin:4px 0}
.mock{position:absolute;inset:0;padding:10px;display:flex;flex-direction:column;justify-content:center;gap:6px;font:12px system-ui,sans-serif;font-style:normal;text-align:left}
.chat span{max-width:85%;padding:5px 10px;border-radius:12px;opacity:0;animation:msg 7s infinite}
.chat .me{align-self:flex-end;background:#D4AF37;color:#060605}
.chat .bot{align-self:flex-start;background:#060605;color:#F6F2EA}
.chat .m2{animation-delay:1s}.chat .m3{animation-delay:2.2s}.chat .m4{animation-delay:3.2s}
.chat i{display:inline-block;width:6px;height:6px;margin:0 2px;border-radius:50%;background:#EBD085;animation:dot 1s infinite alternate}
@keyframes msg{0%{opacity:0;transform:translateY(8px)}8%,80%{opacity:1;transform:none}90%,100%{opacity:0}}
@keyframes dot{to{opacity:.2}}
.mock.slots{display:grid;grid-template-columns:repeat(3,1fr);align-content:center}
.slots span{text-align:center;padding:10px 2px;border-radius:8px;border:1px solid #3a2f14;color:#CFC6B4;animation:book 4s infinite}
@keyframes book{0%,45%{background:#060605;color:#CFC6B4}55%,95%{background:#D4AF37;color:#060605}}
.plots{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}
.plots span{height:26px;border:1px solid #8a7025;border-radius:4px;animation:scan 3s infinite}
@keyframes scan{30%{background:#D4AF37}}
.bar{height:6px;border-radius:9px;background:#060605;overflow:hidden}
.bar span{display:block;height:100%;background:#D4AF37;animation:load 4s ease-in-out infinite}
@keyframes load{from{width:0}80%,to{width:100%}}
.land small{color:#CFC6B4;text-align:center}
#contact .status{display:flex;width:fit-content;margin:0 0 28px}
.pf #contact h2{margin:0 0 16px;line-height:1.3}
#languages .grid{gap:20px;margin-top:24px}
.pf .lang{gap:8px;line-height:1.5;justify-content:flex-start}
.pf .lang .script,.pf .lang strong{display:block;line-height:1.5}
.pf .lang span{display:block;line-height:1.5;margin:0}
.social{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.pf footer{margin-top:56px;padding-top:20px;border-top:1px solid #2d2615;text-align:center;font-size:14px;color:#8d8575}
.pf .mock{line-height:1.35}
.head{display:flex;justify-content:space-between;align-items:center;color:#F6E2A3}
.wave{display:flex;gap:2px;align-items:center;height:16px}
.pf .wave i{width:3px;height:16px;border-radius:3px;background:#D4AF37;margin:0;animation:voice .5s ease-in-out infinite alternate}
@keyframes voice{from{transform:scaleY(.2)}to{transform:scaleY(1)}}
.pf .chat>span{animation:none;opacity:0}
.pf .chat>.me{animation:ask 6s infinite}
.pf .chat>.bot{animation:reply 6s infinite}
@keyframes ask{0%,5%{opacity:0;transform:translateY(8px)}12%,92%{opacity:1;transform:none}100%{opacity:0}}
@keyframes reply{0%,30%{opacity:0;transform:translateY(8px)}38%,92%{opacity:1;transform:none}100%{opacity:0}}
.pf .mock.slots{grid-template-columns:1fr 1fr;gap:6px}
.pf .slots span{display:flex;align-items:center;gap:6px;padding:8px 6px;font-size:11px;text-align:left;animation:pick 4.8s infinite;background:#0b0905}
.slots i{flex:none;width:7px;height:7px;border-radius:50%;background:#34d399;animation:taken 4.8s infinite}
@keyframes pick{0%,16%{border-color:#F6E2A3;box-shadow:0 0 12px #D4AF37;transform:scale(1.04)}20%,100%{border-color:#3a2f14;box-shadow:none;transform:none}}
@keyframes taken{0%,50%{background:#D4AF37}51%,100%{background:#34d399}}
.land svg{width:100%;flex:1;min-height:0}
.land polygon{fill:#17130a;stroke:#8a7025;animation:verify 3.6s infinite}
@keyframes verify{0%,25%{fill:#D4AF37}55%,100%{fill:#17130a}}
.scanner{stroke:#F6E2A3;stroke-width:2;animation:sweep 3.6s linear infinite}
@keyframes sweep{to{transform:translateX(200px)}}
.pin{fill:#34d399;animation:voice .6s infinite alternate;transform-origin:98px 70px}
.pf .chat>span{font-size:13px}
.book .ticket{position:absolute;inset:14px 24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border:1px solid #8a7025;border-radius:14px;background:#0b0905;color:#F6F2EA;opacity:0;animation:show 9s infinite}
.book b{font-size:16px;color:#F6E2A3}
.press{position:relative;width:120px;height:30px}
.press em{position:absolute;inset:0;display:grid;place-items:center;border-radius:99px;font-style:normal;font-weight:700;animation:before 9s infinite}
.press em:first-child{background:#D4AF37;color:#060605}
.press em:last-child{background:#34d399;color:#04231a;opacity:0;animation-name:after}
@keyframes show{0%{opacity:0;transform:translateX(30px)}4%,30%{opacity:1;transform:none}34%,100%{opacity:0;transform:translateX(-30px)}}
@keyframes before{0%,16%{opacity:1}17%,100%{opacity:0}}
@keyframes after{0%,16%{opacity:0;transform:scale(.8)}18%,34%{opacity:1;transform:none}35%,100%{opacity:0}}
.sheet{display:flex;align-items:center;gap:12px;padding:10px;border-radius:12px;background:#F6F0DF;color:#2a210c}
.sheet svg{width:68px;flex:none}
.sheet path{fill:#e9d79b;stroke:#8a7025;stroke-width:2;stroke-dasharray:260;animation:draw 5s infinite}
.sheet circle{fill:#b4472f}
.sheet b,.sheet span{display:block;font-size:11px}
.sheet span{opacity:0;animation:tick 5s infinite}
.stamp{position:absolute;right:14px;bottom:10px;border:3px solid #34d399;color:#34d399;border-radius:8px;padding:1px 10px;font-weight:800;background:#06140e;transform:rotate(-10deg);opacity:0;animation:stamp 5s infinite}
@keyframes draw{from{stroke-dashoffset:260}40%,to{stroke-dashoffset:0}}
@keyframes tick{0%,10%{opacity:0}18%,94%{opacity:1}}
@keyframes stamp{0%,66%{opacity:0;transform:scale(2.2) rotate(-10deg)}74%,96%{opacity:1;transform:rotate(-10deg)}}
/* wider, larger layout */
.pf .wrap{max-width:1500px;width:100%;padding-left:4vw;padding-right:4vw}
@media(min-width:900px){.pf{font-size:18px}.pf .about{max-width:820px}.pf #hero h1{font-size:clamp(30px,3.4vw,52px)}}
.rounded-2xl.award{max-width:100%;padding:28px 32px}
.award h3{font-size:26px}
.pf .award p{font-size:18px}
.award .count.prize{font-size:56px}
.pf h2.small{font-size:clamp(30px,4.2vw,52px)}
.showcase{display:flex;flex-direction:column;gap:36px}
.rounded-2xl.project{display:grid;grid-template-columns:1.25fr 1fr;gap:32px;align-items:center;padding:28px}
.project:nth-child(even) .shot{order:2}
.project .shot{aspect-ratio:16/11;padding:0}
.project h3{font-size:30px;line-height:1.25;margin:4px 0}
.info em{font:italic 36px Georgia,serif;color:#D4AF37}
.info .tags span{font-size:14px}
@media(max-width:860px){.rounded-2xl.project{grid-template-columns:1fr;padding:18px}.project:nth-child(even) .shot{order:0}}
.screen{position:absolute;inset:0;display:flex;flex-direction:column;background:#0b0905;font:clamp(11px,1.1vw,15px)/1.35 system-ui,sans-serif;font-style:normal;text-align:left;color:#F6F2EA;border:1px solid #4a3c17;border-radius:12px;overflow:hidden}
.topbar{display:flex;gap:6px;align-items:center;padding:8px 12px;background:#1d1709;color:#CFC6B4}
.topbar i{width:9px;height:9px;border-radius:50%;background:#8a7025}
.topbar span{margin-left:8px}
.view{flex:1;min-height:0;padding:12px;position:relative}
.talk{display:flex;flex-direction:column;justify-content:flex-end;gap:8px}
.talk>span{max-width:80%;padding:7px 13px;border-radius:14px;animation:s1 8s infinite both}
.talk .q{align-self:flex-end;background:#D4AF37;color:#060605}
.talk .a{align-self:flex-start;background:#221c0d}
.talk>.s2{animation-name:s2}.talk>.s3{animation-name:s3}.talk>.s4{animation-name:s4}
@keyframes s1{0%,3%{opacity:0;transform:translateY(10px)}8%,94%{opacity:1;transform:none}100%{opacity:0}}
@keyframes s2{0%,18%{opacity:0;transform:translateY(10px)}24%,94%{opacity:1;transform:none}100%{opacity:0}}
@keyframes s3{0%,44%{opacity:0;transform:translateY(10px)}50%,94%{opacity:1;transform:none}100%{opacity:0}}
@keyframes s4{0%,58%{opacity:0;transform:translateY(10px)}64%,94%{opacity:1;transform:none}100%{opacity:0}}
.talk .a i{display:inline-block;width:6px;height:6px;margin:0 2px;border-radius:50%;background:#EBD085;animation:dot .6s infinite alternate}
.ask{display:flex;justify-content:space-between;border:1px solid #3a2f14;border-radius:99px;padding:7px 14px;color:#8d8575}
.ask b{color:#D4AF37}
.plan{display:grid;grid-template-columns:1.6fr repeat(4,1fr);grid-template-rows:auto repeat(6,1fr);gap:5px;align-items:stretch}
.plan b{font-weight:500;color:#CFC6B4;align-self:center;white-space:nowrap}
.plan span{border-radius:6px;border:1px solid #2d2615}
.plan .taken{background:#4a3c17}
.plan .new{animation:slot 5s infinite both}
@keyframes slot{0%,25%{background:transparent}40%,90%{background:#D4AF37;box-shadow:0 0 10px #D4AF37}100%{background:transparent}}
.toast{position:absolute;right:14px;bottom:14px;background:#34d399;color:#04231a;font-weight:700;border-radius:99px;padding:6px 14px;animation:s3 5s infinite both}
.dash{display:grid;grid-template-columns:1.2fr 1fr;gap:12px;align-items:center}
.dash svg{width:100%;height:100%;min-height:0}
.dash polygon{fill:#17130a;stroke:#8a7025;stroke-width:1.5}
.dash .chosen{fill:#D4AF37;animation:dot 1s infinite alternate}
.dash circle{fill:#b4472f;stroke:#fff;stroke-width:2}
.side strong,.side>span{display:block;margin-bottom:6px}
.side strong{color:#F6E2A3}
.side>span{animation:tick 6s infinite both}
.meter{height:8px;border-radius:9px;background:#2d2615;overflow:hidden}
.meter div{height:100%;background:#34d399;animation:load 6s infinite both}
.tongues{display:flex;flex-direction:column;gap:18px;margin-top:24px}
.pf .tongues .lang{display:grid;grid-template-columns:1.4fr 1fr 1.4fr;align-items:center;gap:20px;width:100%;max-width:100%;padding:26px 34px;text-align:left}
.pf .tongues .script{font-size:clamp(34px,4.5vw,60px)}
.pf .tongues strong{font-size:28px}
.pf .tongues .lang span{justify-self:end;white-space:pre-line;font-size:17px;text-align:center;padding:8px 20px}
@media(max-width:700px){.pf .tongues .lang{grid-template-columns:1fr;text-align:center}.pf .tongues .lang span{justify-self:center}}
/* toolkit */
.pf .tool h3{font-size:22px;color:#F6E2A3;margin:0 0 14px}
.tool div{display:flex;flex-wrap:wrap;gap:10px}
.tool span{font-size:17px;font-weight:600;border:1px solid #8a7025;background:#1d1709;border-radius:10px;padding:7px 14px}
/* slightly smaller language rows */
.pf .tongues{gap:12px;max-width:1000px;margin-left:auto;margin-right:auto}
.pf .tongues .lang{padding:14px 26px}
.pf .tongues .script{font-size:clamp(28px,3vw,40px)}
.pf .tongues strong{font-size:21px}
.pf .tongues .lang span{font-size:15px;padding:6px 16px}
.talk .a u{display:inline-block}
@keyframes rise{from{opacity:0;transform:translateY(10px)}}
/* 3D land */
.terrain{perspective:800px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;overflow:hidden}
.field{position:relative;width:70%;display:grid;grid-template-columns:repeat(4,1fr);gap:7px;transform:rotateX(55deg) rotateZ(-32deg);transform-style:preserve-3d}
.tile{aspect-ratio:1;border-radius:6px;background:#3a4a24;box-shadow:-2px 2px 0 #1f2913,-5px 5px 0 #141b0c;display:grid;place-items:center;animation:lift 5s ease-in-out infinite both}
.tile.got{background:#D4AF37;box-shadow:-3px 3px 0 #8a7025,-8px 8px 0 #5c4b1c,0 0 22px #D4AF37}
.tile b{font-size:26px;transform:rotateZ(32deg) rotateX(-55deg) translateY(-12px)}
@keyframes lift{0%,100%{transform:translateZ(0)}50%{transform:translateZ(22px)}}
.beam2{position:absolute;top:0;bottom:0;width:6px;background:#34d399;box-shadow:0 0 18px 6px #34d39988;transform:translateZ(30px);animation:cross 3.5s ease-in-out infinite alternate}
@keyframes cross{from{left:0}to{left:98%}}
.drone{position:absolute;top:8px;font-size:32px;animation:fly 7s ease-in-out infinite alternate}
@keyframes fly{from{left:12%}to{left:80%}}
.flow{display:flex;gap:6px;z-index:1}
.flow span{border:1px solid #3a2f14;border-radius:99px;padding:4px 12px;animation:stage 6s infinite both}
@keyframes stage{0%,23%{background:#D4AF37;color:#060605}25%,100%{background:#0b0905;color:#CFC6B4}}
/* land map */
.pf .view.atlas{padding:0}
.atlas svg{position:absolute;inset:0;width:100%;height:100%}
.atlas .plot{fill:#a9d57f;stroke:#4f7d33;stroke-width:2;stroke-dasharray:6 4;animation:survey 6s infinite both}
@keyframes survey{0%,10%{fill:#a9d57f}25%,40%{fill:#ffe08a}60%,100%{fill:#a9d57f}}
.atlas .plot.chosen{animation:none;fill:#ffc233;stroke:#b4472f;stroke-dasharray:none;stroke-width:3}
.marker{animation:drop 3s infinite}
@keyframes drop{0%{transform:translateY(-40px);opacity:0}18%,90%{transform:none;opacity:1}100%{opacity:0}}
.record-card{position:absolute;left:12px;bottom:12px;background:#fff;color:#1f2a18;border-radius:12px;padding:10px 14px;box-shadow:0 8px 24px #0006}
.record-card strong,.record-card span{display:block}
.record-card b{display:inline-block;margin-top:6px;background:#1f8f55;color:#fff;border-radius:99px;padding:2px 12px}
@media(prefers-reduced-motion:reduce){.screen *{animation:none!important;opacity:1}}
@media(prefers-reduced-motion:reduce){.mock *,.stars{animation:none!important;opacity:1!important}}
.row{border-left:2px solid #8a7025;padding:0 0 20px 20px}
.btn{display:inline-block;background:#D4AF37;color:#060605;border:0;border-radius:99px;padding:12px 24px;font-weight:700;text-decoration:none}
 .pf input,.pf textarea{width:100%;background:#090806;color:inherit;border:1px solid #2d2615;border-radius:12px;padding:12px;font:inherit;margin-bottom:12px}

/* chatbot preview: chat window with a small 3D robot typing beside its reply */
.pf .view.talk{display:flex;flex-direction:column;justify-content:flex-end;gap:8px;padding:10px 12px;overflow:hidden;color:#F6F2EA;background:linear-gradient(145deg,#100e0a,#080806 76%)}
.talk .q{flex:none;align-self:flex-end;max-width:80%;padding:7px 13px;border-radius:14px 14px 4px 14px;background:linear-gradient(135deg,#EBD085,#C59A35);color:#171108;animation:rise .4s both}
.talk .a{animation:none;flex:0 1 auto;align-self:flex-start;max-width:80%;padding:8px 13px;border-radius:14px 14px 14px 4px;background:#211b0e;border:1px solid #4a3c17}
.reply{flex:none;display:flex;align-items:flex-end;gap:8px}
.reply .a{align-self:flex-end;max-width:none;min-width:0}
.buddy{flex:none;position:relative;display:flex;width:clamp(100px,30%,170px);height:clamp(118px,13vw,188px);border-radius:16px;background:radial-gradient(circle at 50% 45%,rgba(111,239,255,.2),transparent 70%)}
.robot-stage{position:relative;flex:1;min-height:0}
.robot-stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.talk .a u{display:inline-block;width:2px;height:1em;margin-left:2px;vertical-align:middle;background:#6fefff;animation:dot .4s infinite alternate;text-decoration:none}
.typing-dots{display:inline-flex;gap:5px;padding:5px 2px}
.typing-dots b{width:7px;height:7px;border-radius:50%;background:#6fefff;animation:dot .5s ease-in-out infinite alternate}
.typing-dots b:nth-child(2){animation-delay:.17s}.typing-dots b:nth-child(3){animation-delay:.34s}
.talk .ask{flex:none;background:#0d0b07;border-color:#4a3c17;color:#9d9587;font-size:12px;align-items:center;gap:8px;padding:6px 14px}
@media(max-width:600px){.project .shot{aspect-ratio:4/5}}
`;

/* Animated glimpse of each project (an illustration, replaced by your screenshot if you add one) */
const TALK = [
  ['Where is CSE A?', 'Nanba! CSE A is on the third floor, Room No. 306.'],
  ['Where is the cafeteria?', 'Nanba! Go straight from the L-Block entrance. The canteen is behind the Amenity Centre.'],
  ['Where is the COE office?', 'Nanba! The COE office is on the first floor, Room No. 115.']
];

/* Chat preview: the 3D robot types each answer */
function RoboChat() {
  const [[turn, typed], setStep] = useState([0, 0]);
  const [question, answer] = TALK[turn];
  useEffect(() => {
    const done = typed >= answer.length;
    const id = setTimeout(
      () => setStep(done ? [(turn + 1) % TALK.length, 0] : [turn, typed + 1]),
      done ? 2800 : typed === 0 ? 1500 : 45
    );
    return () => clearTimeout(id);
  }, [turn, typed, answer.length]);
  const busy = typed < answer.length;
  return (
    <div className="view talk">
      <span className="a">Hi! I’m VCET’s Chatbot. Ask me about the campus.</span>
      <span className="q" key={question}>{question}</span>
      <div className="reply">
        <div className="buddy"><Robot3D busy={busy} /></div>
        <span className="a" title={answer}>
          {typed === 0
            ? <span className="typing-dots" aria-label="typing"><b /><b /><b /></span>
            : <>{answer.slice(0, typed)}{busy && <u />}</>}
        </span>
      </div>
      <div className="ask">Ask about rooms, places or clubs… <b>➤</b></div>
    </div>
  );
}

function Glimpse({ kind }) {
  const halls = ['SDC Hall', 'Core Space', 'Conference Hall', 'Sangamam Hall', 'Idea Hub', 'Young Minds Hub'];
  return (
    <div className="screen">
      <div className="topbar"><i /><i /><i /><span>{['VCET’s Chatbot', 'Campus resource booking', 'Land acquisition dashboard'][kind]}</span></div>
      {kind === 0 && <RoboChat />}
      {kind === 1 && (
        <div className="view plan">
          <b /><b>10 AM</b><b>11 AM</b><b>2 PM</b><b>3 PM</b>
          {halls.map((h, r) => [
            <b key={h}>{h}</b>,
            ...[0, 1, 2, 3].map((c) => (
              <span key={h + c} className={(r * 3 + c) % 5 === 0 ? 'taken' : (r + c) % 4 === 1 ? 'new' : ''} style={{ animationDelay: `${((r + c) % 6) * 0.7}s` }} />
            ))
          ])}
          <div className="toast">✓ Idea Hub booked · 11 AM</div>
        </div>
      )}
      {kind === 2 && (
        <div className="view atlas">
          <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="320" height="200" fill="#cfe8b4" />
            <path d="M0 158 C70 130 120 190 200 160 S290 130 320 148 L320 176 C270 160 250 190 190 184 S70 166 0 188 Z" fill="#8fd0ee" />
            <path d="M-5 72 L325 48 M128 -5 L150 205" stroke="#fff" strokeWidth="11" fill="none" />
            {['14,10 116,8 119,56 16,62', '142,8 226,8 229,44 145,50', '240,8 308,12 304,40 243,43', '18,84 128,76 134,138 24,134', '154,74 226,68 232,132 160,140', '244,66 308,62 310,124 248,130'].map((d, i) => (
              <polygon key={d} points={d} className={i === 4 ? 'plot chosen' : 'plot'} style={{ animationDelay: `${i * 0.3}s` }} />
            ))}
            <g className="marker"><path d="M193 104 C178 86 180 70 193 70 C206 70 208 86 193 104 Z" fill="#e4572e" /><circle cx="193" cy="81" r="5" fill="#fff" /></g>
          </svg>
          <div className="record-card">
            <strong>Survey No. 104</strong>
            <span>Area mapped ✓</span>
            <span>Owner notified ✓</span>
            <span>Documents verified ✓</span>
            <b>Approved</b>
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [state, setState] = useState('');
  const honey = useRef(null);
  const go = (id) => document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
  const field = (key) => ({
    value: form[key],
    required: true,
    onChange: (e) => { setForm({ ...form, [key]: e.target.value }); setState(''); }
  });
  const send = async (e) => {
    e.preventDefault();
    if (honey.current.checked) return; // only spam bots tick the hidden box
    setState('sending');
    try {
      if (WEB3FORMS_KEY.startsWith('PASTE_')) throw new Error('Add your Web3Forms access key in App.jsx');
      // Web3Forms forwards the message to the inbox that owns the access key
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: WEB3FORMS_KEY, ...form, subject: `Portfolio message from ${form.name}` })
      });
      const data = await res.json();
      if (String(data.success) !== 'true') throw new Error(data.message);
      setState('sent');
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      console.error('Contact form:', err);
      setState('failed');
    }
  };

  return (
    <div className="pf" onPointerMove={(e) => {
      const card = e.target.closest('.rounded-2xl, .win, .lang');
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - box.left}px`);
      card.style.setProperty('--my', `${e.clientY - box.top}px`);
    }}>
      <div className="progress" />
      <style>{CSS}</style>
      <div className="wrap">
        <nav>
          <strong>Bavana K A</strong>
          {['work', 'awards', 'skills', 'journey', 'contact'].map((id) => (
            <button key={id} className="link" onClick={() => go(id)}>{id[0].toUpperCase() + id.slice(1)}</button>
          ))}
          {Object.entries(LINKS).map(([name, url]) => (
            <a key={name} className="chip" href={url} target="_blank" rel="noreferrer">{name}</a>
          ))}
        </nav>

        <section id="hero">
          <div className="stars" />
          <div className="status"><i />Open to internships and freelance projects</div>
          <div className="hello">Hi, I’m</div>
          <div className="name">Bavana K A</div>
          <h1>Turning “What if” into <span className="gold">“It works.”</span></h1>
          <p className="about">Second-year B.E. Computer Science student at Velalar College of Engineering and Technology, focused on full-stack web development and intelligent software solutions.</p>
          <div className="cta">
            <button className="btn" onClick={() => go('work')}>View my work</button>
            <a className="chip big" href={`mailto:${MAIL}`}>Get in touch</a>
          </div>
          <div className="grid">
            {STATS.map(([v, l]) => (
              <div key={l} className="rounded-2xl"><div className="text-2xl">{v}</div>{l}</div>
            ))}
          </div>
        </section>

        <section id="work">
          <h2>Selected <span className="gold">work</span></h2>
          <div className="showcase">
            {PROJECTS.map((x, n) => (
              <article key={x.title} className="rounded-2xl project">
                <div className="shot">
                  <Glimpse kind={n} />
                  {n !== 0 && <img src={x.image} alt={`Screenshot of ${x.title}`} onError={(e) => (e.currentTarget.style.display = 'none')} />}
                </div>
                <div className="info">
                <em>0{n + 1}</em>
                <h3>{x.title}</h3>
                <p className="gold">{x.line}</p>
                <p>{x.body}</p>
                <div className="tags">{x.tech.map((t) => <span key={t}>{t}</span>)}</div>
                {x.tools && <small>Tools: {x.tools}</small>}
                <div className="links">
                  <a className="chip" href={x.repo} target="_blank" rel="noreferrer">Repository ↗</a>
                  {x.demo && <a className="chip" href={x.demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
                </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="awards">
          <h2 className="small">Awards and <span className="gold">honours</span></h2>
          <div className="rounded-2xl award">
            <h3>Reliance Foundation – Scholar</h3>
            <p>Got selected as one among 5,000 students across India, from over 1.25 lakh applicants, through an aptitude test.</p>
            <div className="count prize">₹2,00,000</div>
            <p>Awarded in aggregate over four years.</p>
          </div>
        </section>

        <section id="education">
          <h2>My <span className="gold">education</span></h2>
          <div className="grid">
            {[['9.25', 'B.E. CSE, CGPA'], ['96.3%', 'Class 12'], ['94.8%', 'Class 10']].map(([v, l]) => (
              <div key={l} className="rounded-2xl"><div className="count">{v}</div>{l}</div>
            ))}
          </div>
        </section>

        <section id="languages">
          <h2>Languages I <span className="gold">speak</span></h2>
          <div className="tongues">
            {[['Tamil', 'தமிழ்', 'Native'], ['English', 'Let’s talk', 'Professional fluency'], ['Japanese', '日本語', 'JLPT N5: result awaited\nJLPT N4 (in progress)']].map(([name, script, level]) => (
              <div key={name} className="lang">
                <div className="script">{script}</div>
                <strong>{name}</strong>
                <span>{level}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="skills">
          <h2>Tools behind the <span className="gold">craft</span></h2>
          <div className="grid">
            {SKILLS.map(([t, s]) => (
              <div key={t} className="rounded-2xl tool"><h3>{t}</h3><div>{s.split(', ').map((x) => <span key={x}>{x}</span>)}</div></div>
            ))}
          </div>
        </section>

        <section id="journey">
          <h2>The journey <span className="gold">so far</span></h2>
          <p>Every event taught me something. Here is how it added up.</p>
          <div className="timeline">
          {JOURNEY.map(([t, b]) => (
            <div key={t} className="row"><h3>{t}</h3><p>{b}</p></div>
          ))}
          </div>
        </section>

        <section id="contact">
          <div className="status"><i />Open to internships and freelance projects</div>
          <h2>Have a spark? <span className="gold">Let’s build it.</span></h2>
          <p>{MAIL}</p>
          <form onSubmit={send}>
            <input ref={honey} type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: 'none' }} />
            <input type="text" name="name" placeholder="Your name" {...field('name')} />
            <input type="email" name="email" placeholder="Your email" {...field('email')} />
            <textarea name="message" rows={4} placeholder="Tell me about your idea" {...field('message')} />
            <button className="btn" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</button>
          </form>
          <div aria-live="polite">
            {state === 'sent' && <p className="gold">Message sent. Thank you, I’ll reply soon.</p>}
            {state === 'failed' && <p>Couldn’t send from here. <a className="gold" href={`mailto:${MAIL}?subject=Portfolio enquiry&body=${encodeURIComponent(form.message)}`}>Email me directly</a>.</p>}
          </div>
          <div className="social">
            <a className="chip big" href={LINKS.GitHub} target="_blank" rel="noreferrer">GitHub ↗</a>
            <a className="chip big" href={LINKS.LinkedIn} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          </div>
        </section>

        <footer>© 2027 · Built by Bavana K A · Driven by curiosity</footer>
      </div>
    </div>
  );
}


const ROLES = ['Problem Solver', 'Hackathon Builder', 'PyMentor'];
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Intro: fly through a gold galaxy, three words rush past, your name lands, then an iris opens onto the page */
const WORDS = ['Ideas.', 'Code.', 'Build.'];

function Intro({ onDone }) {
  const canvasRef = useRef(null);
  const boxRef = useRef(null);
  const [scene, setScene] = useState(0);

  useEffect(() => {
    const c = canvasRef.current;
    const ctx = c.getContext('2d');
    const w = (c.width = window.innerWidth);
    const h = (c.height = window.innerHeight);
    const stars = Array.from({ length: 420 }, () => ({ a: Math.random() * 6.283, d: Math.random(), v: 0.3 + Math.random() }));
    let raf, iris, speed = 0.004;

    const draw = () => {
      ctx.fillStyle = 'rgba(5,4,2,.35)';
      ctx.fillRect(0, 0, w, h);
      for (const s of stars) {
        const before = s.d;
        s.d += speed * s.v * (s.d + 0.1);
        const R = Math.hypot(w, h) / 2;
        ctx.strokeStyle = `rgba(246,226,163,${Math.min(1, s.d * 1.6)})`;
        ctx.lineWidth = s.d * 2.5;
        ctx.beginPath();
        ctx.moveTo(w / 2 + Math.cos(s.a) * before * R, h / 2 + Math.sin(s.a) * before * R);
        ctx.lineTo(w / 2 + Math.cos(s.a) * s.d * R, h / 2 + Math.sin(s.a) * s.d * R);
        ctx.stroke();
        if (s.d > 1) s.d = Math.random() * 0.1;
      }
      speed = Math.min(0.045, speed * 1.012);
      raf = requestAnimationFrame(draw);
    };
    draw();

    const openIris = () => {
      const start = performance.now();
      const step = (t) => {
        const k = Math.max(0, Math.min(1, (t - start) / 1100));
        const r = k * k * Math.hypot(w, h);
        const mask = `radial-gradient(circle, transparent ${r}px, #000 ${r + 2}px)`;
        boxRef.current.style.maskImage = mask;
        boxRef.current.style.webkitMaskImage = mask;
        if (k < 1) iris = requestAnimationFrame(step);
        else onDone();
      };
      iris = requestAnimationFrame(step);
    };

    const timers = [
      setTimeout(() => setScene(1), 900),
      setTimeout(() => setScene(2), 1700),
      setTimeout(() => setScene(3), 2500),
      setTimeout(openIris, 4900)
    ];
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(iris);
    };
  }, []);

  return (
    <div ref={boxRef} style={{ position: 'fixed', inset: 0, zIndex: 100, background: '#050402', color: '#F6F2EA', overflow: 'hidden' }}>
      <style>{`
        @keyframes rush{from{opacity:0;transform:scale(.3);filter:blur(12px)}40%{opacity:1;filter:blur(0)}to{opacity:0;transform:scale(2.4)}}
        @keyframes land{from{opacity:0;transform:translateY(-80px) rotateX(90deg) scale(2)}to{opacity:1;transform:none}}
        @keyframes rise{from{opacity:0;letter-spacing:.6em}to{opacity:1;letter-spacing:.04em}}
      `}</style>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0 }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', perspective: 600 }}>
        {scene < 3 ? (
          <div key={scene} style={{ font: 'italic clamp(64px,15vw,190px) Georgia, serif', color: '#EBD085', animation: 'rush .8s forwards' }}>{WORDS[scene]}</div>
        ) : (
          <>
            <div aria-label="Bavana K A" style={{ font: '700 clamp(44px,11vw,140px) Georgia, serif', color: '#F6E2A3', textShadow: '0 0 40px rgba(212,175,55,.8)', whiteSpace: 'pre' }}>
              {'Bavana K A'.split('').map((ch, i) => (
                <span key={i} aria-hidden="true" style={{ display: 'inline-block', animation: `land .6s ${i * 0.08}s both cubic-bezier(.2,1.4,.4,1)` }}>{ch === ' ' ? '\u00a0' : ch}</span>
              ))}
            </div>
            <div style={{ fontSize: 'clamp(14px,2.5vw,22px)', animation: 'rise 1s 1s both' }}>Welcome to my world</div>
          </>
        )}
      </div>
      <button autoFocus onClick={onDone} style={{ position: 'absolute', right: 20, bottom: 20, background: 'none', border: '1px solid #5c4b1c', borderRadius: 99, color: '#EBD085', padding: '8px 18px', cursor: 'pointer' }}>Skip intro</button>
    </div>
  );
}

/* Text writes itself and numbers count up only when scrolled into view */
function useAlive(rootRef, ready) {
  useEffect(() => {
    if (!ready || calm()) return;
    const root = rootRef.current;
    const jobs = new Map();
    const anims = [];
    const frames = [];
    const timers = [];
    const add = (el, run) => jobs.set(el, [...(jobs.get(el) || []), run]);

    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        jobs.get(en.target).forEach((run) => run());
        io.unobserve(en.target);
      });
    }, { threshold: 0.15 });

    // Headings and paragraphs: left-to-right "writing" reveal
    root.querySelectorAll('section h1, section h2, section h3, section p').forEach((el, i) => {
      const a = el.animate(
        [
          { clipPath: 'inset(-20% 100% -20% 0)', opacity: 0.2 },
          { clipPath: 'inset(-20% -10% -20% 0)', opacity: 1 }
        ],
        { duration: el.tagName === 'P' ? 1100 : 900, delay: (i % 3) * 150, fill: 'both', easing: 'cubic-bezier(.4,0,.2,1)' }
      );
      a.pause();
      anims.push(a);
      add(el.parentElement, () => a.play());
    });

    // Stat numbers: 0 to final value
    const watchers = [];
    const NUM = /(?<![’'A-Za-z\d,.])(?!20\d\d\b)\d[\d,]*(\.\d+)?(?![A-Za-z\d])/g;
    root.querySelectorAll('.text-2xl, .count, section h3, section p').forEach((el) => {
      if (el.firstChild?.nodeType !== 3 || !el.firstChild.nodeValue.match(NUM)) return;
      const node = el.firstChild;
      const final = node.nodeValue;
      const show = (k) => {
        node.nodeValue = final.replace(NUM, (n) => {
          const places = (n.split('.')[1] || '').length;
          const end = Number(n.replace(/,/g, ''));
          const from = el.classList.contains('text-2xl') ? 1 : 0;
          return (from + (end - from) * k).toLocaleString('en-IN', { minimumFractionDigits: places, maximumFractionDigits: places });
        });
      };
      show(0);
      frames.push(() => show(1));
      const time = el.classList.contains('text-2xl') ? 900 : el.classList.contains('prize') ? 1800 : 900;
      let raf = 0;
      let running = false;
      let wait = 0;
      const delay = el.classList.contains('text-2xl') ? 0 : 250;
      const watcher = new IntersectionObserver(([en]) => {
        clearTimeout(wait);
        if (en.intersectionRatio < 0.6 || running) return;
        wait = setTimeout(() => {
          running = true;
          watcher.disconnect();
          let start;
          const step = (t) => {
            start = start || t;
            const k = Math.min(1, (t - start) / time);
            show(1 - Math.pow(1 - k, 1.5));
            if (k < 1) raf = requestAnimationFrame(step);
            else if (el.matches('.text-2xl, .count')) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)', textShadow: '0 0 24px #D4AF37' }, { transform: 'scale(1)' }], { duration: 600 });
          };
          raf = requestAnimationFrame(step);
        }, delay);
      }, { threshold: [0, 0.6] });
      watcher.observe(el);
      watchers.push(() => { clearTimeout(wait); watcher.disconnect(); cancelAnimationFrame(raf); });
    });

    // Each achievement slides in as it is reached
    root.querySelectorAll('.row, .project, .lang').forEach((el, i) => {
      const a = el.animate(
        [{ opacity: 0, transform: el.classList.contains('row') ? 'translateX(-48px)' : `translate(${i % 2 ? 90 : -90}px, 30px) scale(.96)` }, { opacity: 1, transform: 'none' }],
        { duration: 800, fill: 'both', easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
      a.pause();
      anims.push(a);
      add(el, () => a.play());
    });

    jobs.forEach((_, el) => io.observe(el));

    // Typed role line under the hero headline
    const line = document.createElement('div');
    line.style.cssText = 'margin-top:14px;font-size:18px;color:#C9A23E;min-height:28px';
    const headline = root.querySelector('#hero h1');
    if (headline) headline.after(line);
    let r = 0, n = 0, dir = 1;
    let typer;
    const type = () => {
      n += dir;
      line.textContent = `I am a ${ROLES[r].slice(0, n)}|`;
      let wait = dir > 0 ? 90 : 40;
      if (n === ROLES[r].length) { dir = -1; wait = 1400; }
      else if (n === 0) { dir = 1; r = (r + 1) % ROLES.length; }
      typer = setTimeout(type, wait);
    };
    type();

    return () => {
      io.disconnect();
      watchers.forEach((stop) => stop());
      anims.forEach((a) => a.cancel());
      timers.forEach(cancelAnimationFrame);
      frames.forEach((f) => f());
      clearTimeout(typer);
      line.remove();
    };
  }, [ready]);
}

function NetraAlive({ children }) {
  const rootRef = useRef(null);
  const [ready, setReady] = useState(calm);

  useEffect(() => {
    document.body.style.overflow = ready ? '' : 'hidden';
    return () => (document.body.style.overflow = '');
  }, [ready]);

  useAlive(rootRef, ready);

  return (
    <div ref={rootRef} className="netra-alive">
      <style>{`
        /* Airier, cleaner layout */
        .netra-alive section { margin-top: clamp(40px, 8vw, 104px) !important; }
        .netra-alive section#hero { margin-top: 16px !important; }
        .netra-alive section h2 { font-size: clamp(30px, 4.2vw, 52px); line-height: 1.08; letter-spacing: -0.03em; }
        .netra-alive section .rounded-2xl { border-radius: 24px; }
      `}</style>
      {children || (
        <p style={{ padding: 32, textAlign: 'center' }}>
          The intro works. Your portfolio appears here when you wrap it: &lt;NetraAlive&gt;&lt;App /&gt;&lt;/NetraAlive&gt;
        </p>
      )}
      {!ready && <Intro onDone={() => setReady(true)} />}
    </div>
  );
}

export default function Page() {
  return (
    <NetraAlive>
      <App />
    </NetraAlive>
  );
}
