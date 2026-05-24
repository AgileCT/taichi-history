/**
 * 太极拳的历史 — 交互与功能增强逻辑
 * Handles: Bilingual toggles, Sticky nav, Lineage path tracing, Bios modals, Guqin BGM Player, and Tai Chi History Quiz
 */

document.addEventListener('DOMContentLoaded', () => {
  initLanguage();
  initNav();
  initReveal();
  initSmoothScroll();
  initLineageHighlights();
  initBiosModal();
  initBgmPlayer();
  initQuiz();
  initAccessibility();
});

/* ===== GLOBALS ===== */
let currentLang = 'zh';

/* ===== 1. BILINGUAL LANGUAGE CONTROLLER ===== */
function initLanguage() {
  const savedLang = localStorage.getItem('taichi_lang');
  if (savedLang) {
    currentLang = savedLang;
  } else {
    currentLang = 'zh';
  }

  setLanguage(currentLang);

  const switchers = document.querySelectorAll('.lang-switcher');
  switchers.forEach(sw => {
    const btnZh = sw.querySelector('[data-lang="zh"]');
    const btnEn = sw.querySelector('[data-lang="en"]');

    if (btnZh && btnEn) {
      btnZh.addEventListener('click', () => setLanguage('zh'));
      btnEn.addEventListener('click', () => setLanguage('en'));
    }
  });
}

function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('taichi_lang', lang);

  const metaDesc = document.querySelector('meta[name="description"]');
  const ogTitle = document.querySelector('meta[property="og:title"]');
  const ogDesc = document.querySelector('meta[property="og:description"]');
  const twTitle = document.querySelector('meta[name="twitter:title"]');
  const twDesc = document.querySelector('meta[name="twitter:description"]');

  if (lang === 'en') {
    document.body.classList.add('en-mode');
    document.documentElement.lang = 'en';
    document.title = 'Tai Chi · 600 Years of Heritage';
    if (metaDesc) {
      metaDesc.setAttribute('content', 'Explore the 600-year history and heritage of Tai Chi Chuan from Chenjiagou to the world. Learn about its origins, lineage evolution, and legendary masters.');
    }
    if (ogTitle) ogTitle.setAttribute('content', 'Tai Chi · 600 Years of Heritage');
    if (ogDesc) ogDesc.setAttribute('content', 'Explore the 600-year history and heritage of Tai Chi Chuan from Chenjiagou to the world.');
    if (twTitle) twTitle.setAttribute('content', 'Tai Chi · 600 Years of Heritage');
    if (twDesc) twDesc.setAttribute('content', 'Explore the 600-year history and heritage of Tai Chi Chuan from Chenjiagou to the world.');
  } else {
    document.body.classList.remove('en-mode');
    document.documentElement.lang = 'zh-CN';
    document.title = '太极拳 · 六百年传承';
    if (metaDesc) {
      metaDesc.setAttribute('content', '探索太极拳从陈家沟到世界的六百年传承历史，了解太极拳的起源、流派演变与代表人物。');
    }
    if (ogTitle) ogTitle.setAttribute('content', '太极拳 · 六百年传承');
    if (ogDesc) ogDesc.setAttribute('content', '探索太极拳从陈家沟到世界的六百年传承历史，了解太极拳的起源、流派演变与代表人物。');
    if (twTitle) twTitle.setAttribute('content', '太极拳 · 六百年传承');
    if (twDesc) twDesc.setAttribute('content', '探索太极拳从陈家沟到世界的六百年传承历史，了解太极拳的起源、流派演变与代表人物。');
  }

  // Update aria-labels for screen readers in selected language
  const closeBtn = document.getElementById('modal-close');
  if (closeBtn) {
    closeBtn.setAttribute('aria-label', lang === 'en' ? 'Close biography pop-up' : '关闭人物弹窗');
  }
  const navToggle = document.querySelector('.nav-toggle');
  if (navToggle) {
    navToggle.setAttribute('aria-label', lang === 'en' ? 'Menu' : '菜单');
  }

  updateBgmAriaLabel();

  // Update switcher button highlights
  const buttons = document.querySelectorAll('.lang-btn');
  buttons.forEach(btn => {
    if (btn.getAttribute('data-lang') === lang) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Dispatch event so active widgets (like Quiz or open Modal) can re-render in the correct language
  document.dispatchEvent(new CustomEvent('langChanged', { detail: lang }));
}

/* ===== 2. STICKY NAVIGATION & ACTIVE SECTION HIGHLIGHT ===== */
function initNav() {
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  const navAnchors = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 200) {
      nav.classList.add('visible');
    } else {
      nav.classList.remove('visible');
    }

    // Highlight active section
    const sections = document.querySelectorAll('.section, .hero, .epilogue');
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 130;
      if (y >= top) current = sec.id;
    });

    navAnchors.forEach(a => {
      a.classList.remove('active');
      if (a.getAttribute('href') === '#' + current) a.classList.add('active');
    });
  });

  // Mobile toggle
  if (toggle) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
    });
    navAnchors.forEach(a => {
      a.addEventListener('click', () => links.classList.remove('open'));
    });
  }
}

/* ===== 3. SCROLL REVEAL ===== */
function initReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  reveals.forEach(el => observer.observe(el));
}

/* ===== 4. SMOOTH SCROLL ===== */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        const offset = 80;
        const y = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });
  });
}

/* ===== 5. INTERACTIVE LINEAGE HIGHLIGHTS ===== */
// Defines the exact structural paths connecting masters back to the founder Chen Wangting
const pathMaps = {
  'chen_wangting': ['node-chen_wangting'],
  'chen_family': ['node-chen_family', 'line-1', 'node-chen_wangting'],
  'chen_changxing': ['node-chen_changxing', 'line-2', 'node-chen_family', 'line-1', 'node-chen_wangting'],
  'chen_youben': ['node-chen_youben', 'line-2', 'node-chen_family', 'line-1', 'node-chen_wangting'],
  'chen_qingping': ['node-chen_qingping', 'line-2', 'node-chen_family', 'line-1', 'node-chen_wangting'],
  'wu_yuxiang': ['node-wu_yuxiang', 'line-3', 'node-chen_qingping', 'line-2', 'node-chen_family', 'line-1', 'node-chen_wangting'],
  'yang_banhou': ['node-yang_banhou', 'line-4', 'node-yang_luchan', 'line-3', 'node-chen_changxing', 'line-2', 'node-chen_family', 'line-1', 'node-chen_wangting'],
  'quan_you': ['node-quan_you', 'line-4', 'node-yang_luchan', 'line-3', 'node-chen_changxing', 'line-2', 'node-chen_family', 'line-1', 'node-chen_wangting'],
  'sun_lutang': ['node-sun_lutang', 'line-4', 'node-wu_yuxiang', 'line-3', 'node-chen_qingping', 'line-2', 'node-chen_family', 'line-1', 'node-chen_wangting']
};

// Fix the typo in yang_luchan mapping
pathMaps['yang_luchan'] = ['node-yang_luchan', 'line-3', 'node-chen_changxing', 'line-2', 'node-chen_family', 'line-1', 'node-chen_wangting'];

function initLineageHighlights() {
  const nodes = document.querySelectorAll('.tree-node.clickable');
  
  nodes.forEach(node => {
    const masterKey = node.getAttribute('data-master');
    if (!masterKey || !pathMaps[masterKey]) return;

    // Hover Event: Trace path
    node.addEventListener('mouseenter', () => {
      highlightPath(masterKey, true);
    });

    node.addEventListener('mouseleave', () => {
      highlightPath(masterKey, false);
    });
    
    // Click Event: Open bio details modal
    node.addEventListener('click', () => {
      showMasterDetails(masterKey);
    });
  });
}

function highlightPath(masterKey, activate) {
  const elements = pathMaps[masterKey];
  if (!elements) return;

  elements.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      if (activate) {
        el.classList.add('path-active');
      } else {
        el.classList.remove('path-active');
      }
    }
  });
}

/* ===== 6. MASTER BIOGRAPHIES MODAL MANAGER ===== */
const masterBios = {
  'zhang_sanfeng': {
    name: { zh: '张三丰', en: 'Zhang Sanfeng' },
    era: { zh: '元末明初 · 武当道士', en: 'Late Yuan / Early Ming · Wudang Taoist' },
    img: 'assets/images/zhang_sanfeng.webp',
    bio: {
      zh: '<p>传说中的太极拳鼻祖，武当派开山宗师。传说他于武当山精修内功时，偶见蛇鹤相斗，受其启发，将道家以柔克刚、以静制动的修行哲理融入武功，创立了太极拳、太极剑等内家拳体系。</p><p>虽然武术史学界更倾向于陈王廷创拳考证，但张三丰在道家传承与民间太极文化中，始终被视为至高无上的精神领袖和宗师图腾。</p>',
      en: '<p>The legendary founder of Tai Chi and Wudang martial arts. According to Taoist lore, while practicing inner alchemy on Mount Wudang, he witnessed a crane and a snake in fierce combat. Inspired by their fluid motions, he integrated Taoist principles of overcoming hardness with softness and motion with stillness into boxing arts, formulating the core internal system of Tai Chi.</p><p>While historical academics recognize Chen Wangting as the creator, Zhang Sanfeng remains the supreme spiritual pioneer of Tai Chi in Taoist lineage and global culture.</p>'
    }
  },
  'chen_bu': {
    name: { zh: '陈卜', en: 'Chen Bu' },
    era: { zh: '明洪武年间 · 陈氏始祖', en: 'Ming Dynasty (1374) · Chen Ancestor' },
    img: 'assets/images/chenjiagou_scene.webp',
    bio: {
      zh: '<p>河南温县陈家沟陈氏家族的始祖。原籍山西泽州郡，精通各种家传拳械。明洪武七年（1374年），由于官府强令迁民，陈卜带领族人离乡，最终定居于河南怀庆府温县。</p><p>陈卜因其忠厚正直且勇武过人深受乡邻敬重。他定居常杨村后，在该村设立了武学社教授族人子孙，从此奠定了陈家沟六百年来世代习武、尚武传家的深厚武学传统。</p>',
      en: '<p>The founding ancestor of the Chen family of Chenjiagou. Originally from Zezhou Prefecture, Shanxi, he was highly accomplished in traditional weapons and boxing. In 1374, due to imperial migration policies, Chen Bu led his clan to settle in Wen County, Henan.</p><p>Earning immense local respect for his integrity and prowess, he established a martial arts society in the village, sowing the structural seeds for Chenjiagou\'s 600-year multigenerational martial legacy.</p>'
    }
  },
  'chen_wangting': {
    name: { zh: '陈王廷', en: 'Chen Wangting' },
    era: { zh: '1600-1680 · 太极拳创始人', en: '1600-1680 · Creator of Tai Chi' },
    img: 'assets/images/chen_wangting.webp',
    bio: {
      zh: '<p>学术界考证的太极拳创始人，明末清初武庠生，文武双全。年轻时曾走镖山东，扫荡群匪，在抗明防乱中屡立战功，曾任温县“乡兵守备”。</p><p>明亡清立后，他隐居家乡陈家沟，在家传拳术基础上，博采戚继光《拳经三十二式》的实战姿势，有机融合道家导引吐纳之术与中医经络学说。他以《易经》太极阴阳相生之理贯穿全套动作，独创了太极拳套路以及极具对抗训练价值的“双人推手”与“双人粘枪”竞技法，开辟了太极拳的三百年辉煌史。</p>',
      en: '<p>The historically recognized founder of Tai Chi. A scholar-warrior, he earned military accolades in the late Ming Dynasty. He gained massive renown by escorting trade convoys and clearing bandit gangs in Shandong, later serving as the Military Garrison Commander of Wen County.</p><p>Following the Ming collapse, he retired as a hermit in Chenjiagou. Combining ancestral combat skills with General Qi Jiguang\'s classic fighting postures, Taoist Daoyin breathing, and traditional meridian theories, he established Tai Chi Chuan. He also invented Double Push Hands (Tui Shou), completely revolutionizing training methodologies.</p>'
    }
  },
  'chen_family': {
    name: { zh: '陈氏世传宗师', en: 'Chen Clan Successors' },
    era: { zh: '明清时代 · 第九世至第十四世', en: 'Ming to Qing · 9th to 14th Generations' },
    img: 'assets/images/chenjiagou_scene.webp',
    bio: {
      zh: '<p>太极拳由陈王廷创编后，在陈家沟陈氏家族内部秘传数代。从第九世至第十四世之间，陈氏子孙恪守“非本族不传”的古老戒规，秉承耕读传家、文武兼修的风骨，在封闭的乡村环境中不断锤炼和丰富了太极拳的技术体系。</p><p>期间，太极拳逐渐演变出老架、小架等不同演练特点的套路框架，孕育了极高的民间习练水平，为日后陈长兴打破门规、杨露禅将太极拳推向全国打下了牢固的根基。</p>',
      en: '<p>After Chen Wangting created Tai Chi, the art was secretly preserved and transmitted purely within the Chen family. From the 9th to the 14th generations, descendants adhered strictly to family privacy, keeping the boxing in Chenjiagou.</p><p>During this quiet century of closed development, they refined the routines, slowly dividing them into Old Frame (Lao Jia) and Small Frame (Xiao Jia), ensuring highly sophisticated boxing and conditioning standards before the art eventually went public.</p>'
    }
  },
  'chen_changxing': {
    name: { zh: '陈长兴', en: 'Chen Changxing' },
    era: { zh: '1771-1853 · 第十四世 · 老架宗师', en: '1771-1853 · 14th Gen · Old Frame Master' },
    img: 'assets/images/chen_wangting.webp',
    bio: {
      zh: '<p>陈氏太极拳第六代传人。他行拳站立时身躯端正，步伐沉稳如泰山磐石，人称“牌位大王”。他将陈王廷创编的多路太极拳归纳整理，定型为陈式太极拳“老架”一路和二路（炮捶）。</p><p>陈长兴最具历史意义的贡献在于，他冒着违背祖训的重重压力，收河北永年人杨露禅为徒。这一突破性的决定，彻底打破了陈氏太极拳秘不外传的古老家规，使得太极拳迈出了走向世界、造福世人的关键一步。</p>',
      en: '<p>A prominent 6th-generation heir of Tai Chi. Renowned for practicing boxing with an incredibly upright, unshakeable posture, he was affectionately nicknamed the "Tablet King." He consolidated the family\'s various routines into the classic Chen-style Old Frame (Lao Jia) Routine 1 and Routine 2 (Cannon Fist).</p><p>His most monumental historic contribution was breaking centuries of strict family taboos to accept Yang Luchan, an outsider, as his disciple. This critical decision paved the way for Tai Chi to leave Chenjiagou and step onto the global stage.</p>'
    }
  },
  'chen_youben': {
    name: { zh: '陈有本', en: 'Chen Youben' },
    era: { zh: '清代宗师 · 新架首创者', en: 'Qing Dynasty · Creator of New Frame' },
    img: 'assets/images/chenjiagou_scene.webp',
    bio: {
      zh: '<p>清朝中晚期温县陈家沟著名的太极拳教育家。他在继承家传老架拳术的基础上进行了大胆革新，去掉了部分难度过大、震脚纵跳等不易普及的爆发性动作，使行拳架势更加圆活顺遂、柔和自然，世人称为“新架”（或称略架）。</p><p>陈有本一生诲人不倦，带出了大批杰出的太极拳继承人，为太极拳的社会普及作出了不可磨灭的理论与实践贡献。</p>',
      en: '<p>A legendary Tai Chi teacher of Chenjiagou in the late Qing Dynasty. Fusing classic forms with progressive pedagogies, he modified the Old Frame by softening highly explosive movements, jump stomps, and complex spins. The result was a smooth, round, and highly accessible flow called the "New Frame" (Xin Jia).</p><p>His modifications significantly broadened the appeal of Tai Chi, training a massive contingent of highly skilled masters and enriching theoretical and practical research.</p>'
    }
  },
  'chen_qingping': {
    name: { zh: '陈清萍', en: 'Chen Qingping' },
    era: { zh: '1795-1868 · 赵堡太极拳宗师', en: '1795-1868 · Zhaobao Tai Chi Grandmaster' },
    img: 'assets/images/chenjiagou_scene.webp',
    bio: {
      zh: '<p>清代中晚期著名宗师，原籍陈家沟，后迁居温县赵堡镇。他从陈有本习得新架太极拳，功力极深，并将新架改良为姿势紧凑、圈小而劲捷的赵堡“小架”太极拳。</p><p>陈清萍是一位承前启后的枢纽式人物，他教学思想开放，培养出众多杰出弟子。杨式太极创始人杨露禅曾向他求教，武式太极创始人武禹襄也曾专门赴赵堡镇拜其为师。他为多大太极流派的诞生起到了关键的孵化作用。</p>',
      en: '<p>An influential Qing Dynasty master who moved from Chenjiagou to the nearby Zhaobao Town. Learning under Chen Youben, he modified the New Frame into a compact, tightly circular, and highly energetic style, establishing Zhaobao Small Frame.</p><p>An open-minded teacher, he acted as a pivotal bridge between major lineages. Yang Luchan sought his guidance, and Wu/Hao Style founder Wu Yuxiang specifically stayed in Zhaobao to study under him, making him a critical catalyst for multiple modern Tai Chi sects.</p>'
    }
  },
  'yang_luchan': {
    name: { zh: '杨露禅', en: 'Yang Luchan' },
    era: { zh: '1799-1872 · "杨无敌" · 杨式创始人', en: '1799-1872 · "Invincible Yang" · Yang Style Founder' },
    img: 'assets/images/yang_luchan.webp',
    bio: {
      zh: '<p>河北永年人，杨式太极拳的开山鼻祖。他自幼酷爱武术，为了求得真传，先后三次赴河南陈家沟，拜师陈长兴，潜心学艺近二十年，备尝艰辛，最终大成。</p><p>学成后，杨露禅受荐前往北京授拳。他身怀绝技，多次在大内侍卫和各路高手的挑战中未尝一败，因其技击神妙莫测、出手轻柔却威力惊人，被京城武林尊称为“杨无敌”。他为了适应社会各界强身健体的迫切需要，对拳架进行了初步简化和柔化，使动作更加舒展、平缓。杨露禅是将太极拳带出深山、扬名天下的第一功臣。</p>',
      en: '<p>A native of Yongnian, Hebei, and the legendary founder of Yang Style Tai Chi. Drawn to martial arts from childhood, he traveled three times to Chenjiagou, studying under Chen Changxing for nearly twenty years. His extreme dedication earned him the full transmission of the system.</p><p>Later, he was invited to teach martial arts to the imperial family in Beijing. Confronting countless challenges from security elites and grandmasters, he remained undefeated, earning the title "Invincible Yang." To suit general health goals, he smoothed and stretched the postures, initiating the global journey of Tai Chi Chuan.</p>'
    }
  },
  'wu_yuxiang': {
    name: { zh: '武禹襄', en: 'Wu Yuxiang' },
    era: { zh: '1812-1880 · 儒雅一代宗师', en: '1812-1880 · Scholarly Grandmaster' },
    img: 'assets/images/chenjiagou_scene.webp',
    bio: {
      zh: '<p>河北永年人，武式太极拳创始人。他出身书香门第，文人风骨，精通兵法拳术。他起初从同乡杨露禅学习陈长兴所传老架，后为追求更高境界，专程奔赴河南温县，拜赵堡镇名师陈清萍为师，潜心钻研新架与小架月余，尽得神妙。</p><p>武禹襄最为显著的贡献是奠定了太极拳的理论基础。他在长兄武澄清于舞阳舞馆偶然获得王宗岳的《太极拳谱》后，如获至宝，结合自身练功感悟，撰写了《十三势行功要解》《太极拳解》等大量经典理论文献，创立了“姿势紧凑、圈小劲捷、势简技繁”的武式太极拳体系。</p>',
      en: '<p>A native of Yongnian, Hebei, and the founder of Wu (Hao) Style. Born to a scholarly gentry family, he was well-versed in military strategy and boxing. He initially studied Old Frame under Yang Luchan, then spent a month in Zhaobao Town mastering Small Frame under Chen Qingping.</p><p>His defining legacy is his brilliant theoretical work. After his brother found Master Wang Zongyue\'s long-lost "Tai Chi Chuan Manual" in an old salt shop, Wu combined it with his own practice to write foundational texts like "The Essence of the 13 Postures." He formulated a compact, precise, and highly subtle style.</p>'
    }
  },
  'yang_banhou': {
    name: { zh: '杨班侯', en: 'Yang Banhou' },
    era: { zh: '1837-1892 · 杨露禅次子 · 刚烈名家', en: '1837-1892 · Son of Yang Luchan' },
    img: 'assets/images/yang_luchan.webp',
    bio: {
      zh: '<p>杨露禅次子，杨式太极拳第二代核心代表。他自幼跟随父亲接受极其严苛的武功训练，功力出神入化，性格刚烈火爆，技击威猛异常，在北京教拳时同样留下了打遍天下未逢敌手的美誉。</p><p>杨班侯在太极拳由武备向养生转变的进程中保留了极强的杀伤技击特点。他曾传授满族旗人全佑武功，是吴式太极拳的重要源头之一，其独特的刚烈拳风在太极传承史中独树一帜。</p>',
      en: '<p>The second son of Yang Luchan and a top 2nd-generation master of Yang Style. Undergoing rigorous training under his father from childhood, he possessed peerless martial skill and a fierce, uncompromising personality. He established a reputation in Beijing matching his father\'s invincibility.</p><p>Preserving the lethal combat application of the art, he famously trained Manchu military officer Quan You, thereby acting as the crucial fountainhead for Wu Style Tai Chi.</p>'
    }
  },
  'quan_you': {
    name: { zh: '全佑', en: 'Quan You' },
    era: { zh: '1834-1902 · 满族宗师 · 吴式奠基人', en: '1834-1902 · Manchu Master · Wu Style Pioneer' },
    img: 'assets/images/yang_luchan.webp',
    bio: {
      zh: '<p>满族人，吴式太极拳的实际奠基者。他本为清朝大内禁卫军侍卫，在杨露禅于端王府教拳时拜其为师。由于身份关系，杨露禅让他名义上拜次子杨班侯为师，但实际上全佑得杨露禅手把手亲自传授，尽得杨氏大架与小架真传。</p><p>全佑行拳神妙轻灵，以擅长柔化、轻化劲力闻名。他将所学太极拳传授给儿子吴鉴泉。吴鉴泉在此基础上进一步修改定型，最终创立了影响深远的吴式太极拳派系。</p>',
      en: '<p>A Manchu officer in the Qing imperial guards and the actual pioneer of Wu Style. When Yang Luchan taught at the prince\'s mansion, Quan You became his student. Formally registered under Yang Banhou due to imperial class protocols, he received hands-on instructions directly from Yang Luchan.</p><p>Renowned for his delicate, highly refined soft-neutralization skills, he passed his legacy to his son, Wu Jianquan, who standardized these movements into Wu Style Tai Chi.</p>'
    }
  },
  'sun_lutang': {
    name: { zh: '孙禄堂', en: 'Sun Lutang' },
    era: { zh: '1860-1933 · 孙式太极创始人 · "武圣"', en: '1860-1933 · "Martial Sage" · Sun Style Founder' },
    img: 'assets/images/yang_luchan.webp',
    bio: {
      zh: '<p>近代公认的武学大宗师，孙式太极拳创始人。他天资绝伦，年轻时将形意拳、八卦掌皆练至化境，威震武林。中年时，他向武式太极拳传人郝为真（郝如真）求教。郝为真重病时得孙禄堂悉心照顾，感激之下将武式太极拳的精髓倾囊相授。</p><p>孙禄堂融汇毕生所学，将形意拳的刚烈步法、八卦掌的飘逸身法与太极拳的阴阳圆融完美结合，创编了“进退相随、开合自然、小巧敏捷”的孙式太极拳（又称开合鼓荡太极拳），是太极史上将内家三门武学融会贯通的第一人。</p>',
      en: '<p>One of the greatest grandmasters in modern Chinese history and founder of Sun Style Tai Chi. A prodigy, he mastered Xingyiquan and Baguazhang to perfection in his youth. In mid-life, he studied Wu/Hao Style Tai Chi under grandmaster Hao Weizhen, who taught him in gratitude for Sun nursing him through a deadly illness.</p><p>Integrating the rapid footwork of Xingyi, the circular agility of Bagua, and the flowing harmony of Tai Chi, he created Sun Style Tai Chi (famous as "Open-Close Tai Chi"). He is widely celebrated as the supreme synthesizing genius of internal martial arts.</p>'
    }
  },
  'chen_fake': {
    name: { zh: '陈发科', en: 'Chen Fake' },
    era: { zh: '1887-1957 · 第十七世 · 现代陈式领军', en: '1887-1957 · 17th Gen · Modern Chen Vanguard' },
    img: 'assets/images/chen_wangting.webp',
    bio: {
      zh: '<p>陈氏第十七世嫡宗传人，陈长兴曾孙。1928年，他受邀离开闭塞的河南陈家沟，前往北京传拳。他以极高的武德与惊人的实力“挨着何处何处击，将人击出不见形”，折服了无数武术名家，在京城武林名声大噪。</p><p>陈发科在京授拳近三十年，对陈氏太极拳进行了划时代的改革，将传统古老拳架归纳并重新设计了流传极广的83式大架和71式炮捶（新架），并在1953年创办“首都武术研究社”，成功将陈氏太极拳推向了全国主流城市。</p>',
      en: '<p>A 17th-generation lineage heir of the Chen clan and great-grandson of Chen Changxing. In 1928, he was invited to teach in Beijing. Astounding the capital\'s martial community with his unmatched skill—described as "striking instantly on contact, launching opponents invisibly"—he became an instant sensation.</p><p>Teaching in Beijing for three decades, he reformed the boxing, designing the famous 83-posture form and co-founding the Capital Martial Arts Research Society, introducing Chen Style to major urban centers.</p>'
    }
  },
  'yang_chengfu': {
    name: { zh: '杨澄甫', en: 'Yang Chengfu' },
    era: { zh: '1883-1936 · 杨式太极定型者', en: '1883-1936 · Yang Style Standardizer' },
    img: 'assets/images/yang_luchan.webp',
    bio: {
      zh: '<p>杨露禅之孙，现代杨式太极拳的集大成者与定型者。他性格宽厚，教学严谨，为了顺应太极拳普及大众健身的历史潮流，他将杨露禅所传拳架中高难度的动作进行了标准化修改，使其定型为“舒展大方、柔和缓慢、速度均匀、不震不跳”的杨式大架。</p><p>他先后走遍上海、广州、杭州等地授拳，著有《太极拳体用全书》等多部武学经典。其定型的杨式大架成为日后国家编创“24式简化太极拳”的基础蓝本，对太极拳在全世界的传播作出了不可估量的贡献。</p>',
      en: '<p>The grandson of Yang Luchan and the great standardizer of modern Yang Style Tai Chi. Recognizing the historical shift from battlefield weapon to general health system, he refined the postures into the classic "Large Frame" (Da Jia): stretched, smooth, and gentle, without stomps or sudden jerks.</p><p>He traveled extensively through Shanghai, Guangzhou, and Hangzhou to teach, writing seminal books like "The Complete Book of Tai Chi Body and Application." His standard routine served as the direct basis for the modern 24-Posture Simplified Tai Chi Chuan.</p>'
    }
  },
  'chen_zhaokui': {
    name: { zh: '陈照奎', en: 'Chen Zhaokui' },
    era: { zh: '1928-1981 · 陈发科之子 · 传回故里功臣', en: '1928-1981 · Re-introducing Pioneer' },
    img: 'assets/images/chen_wangting.webp',
    bio: {
      zh: '<p>陈发科之子，陈氏第十八世名家。1963年起他继承父业，在上海、南京等大城市巡回教授陈式太极拳。最具有传奇色彩的是，1972年起，他受家乡邀请先后三次返回河南陈家沟，将陈发科在北京改良完善的陈式太极拳83式（新架一路）和71式（二路炮捶）毫无保留地传授回故里，培养出陈小旺、陈正雷、朱天才、王西安等“四大金刚”，使断代数十年、几近失传的陈家沟陈氏太极重现辉煌。</p>',
      en: '<p>The son of Chen Fake and a highly influential 18th-generation master. Starting in 1963, he taught the family art extensively in Shanghai and Nanjing. Crucially, starting in 1972, he made three historic trips back to Chenjiagou upon invitation.</p><p>He fully re-taught the advanced Beijing 83-posture and Cannon Fist routines to hometown youths, personally training contemporary icons like Chen Xiaowang and Chen Zhenglei, fully restoring Chenjiagou\'s fading heritage.</p>'
    }
  },
  'chen_xin': {
    name: { zh: '陈鑫', en: 'Chen Xin' },
    era: { zh: '1849-1929 · 理论集大成者', en: '1849-1929 · Master Theoretical Compiler' },
    img: 'assets/images/chenjiagou_scene.webp',
    bio: {
      zh: '<p>字品三，温县陈家沟陈氏第十六世名家，晚清岁贡生。他感于太极拳虽在家族代代相传，但一直缺乏系统、科学的文字理论总结，发愤著书立说。他耗尽毕生心血，在贫寒交迫中历时十二年，终于完成了武学神作《陈氏太极拳图画讲义》（出版时更名《陈氏太极拳图说》）。</p><p>该书以《易经》阴阳生克说拳理，科学论证了太极拳与人体十二经络的密切关系，第一次系统阐明了太极拳的核心——“缠丝劲”理论，是太极史中最重要的理论里程碑。</p>',
      en: '<p>A highly educated 16th-generation master of the Chen family. Fearing that the family\'s martial legacy might fade or be distorted without written texts, he dedicated his later years to writing. Despite extreme poverty, he spent twelve years writing the legendary "Illustrated Compendium of Chen Family Tai Chi Chuan."</p><p>By explaining martial arts via I Ching concepts, and charting meridian energy streams, he systematically formulated the core "Silk Reeling" (Chan Si) theory, leaving behind the most treasured theoretical manual in Tai Chi history.</p>'
    }
  },
  'chen_zhaopi': {
    name: { zh: '陈照丕', en: 'Chen Zhaopi' },
    era: { zh: '1893-1972 · 承前启后一代宗师', en: '1893-1972 · Legend of Lineage Preservation' },
    img: 'assets/images/chen_wangting.webp',
    bio: {
      zh: '<p>陈氏第十八世宗师，陈长兴曾孙。1928年，他孤身前往北京打擂教拳，成功为陈氏太极拳在北京打下了立足之地，随后推荐三叔陈发科进京。抗战爆发后，他返回家乡组织抗日，并多次担任武术教官。</p><p>文革动荡时期，太极拳被打为封建余孽，陈家沟传承几乎断绝。在极其艰难的岁月中，陈照丕顶着巨大政治风险，在自家小院里偷偷传授拳术，呕心沥血地保存了火种。他晚年全力培养了陈正雷、王西安等年轻一代，为陈家沟太极拳的复兴奉献了毕生精力，是名副其实的“守护火种之人”。</p>',
      en: '<p>An 18th-generation grandmaster and great-grandson of Chen Changxing. In 1928, he traveled alone to Beijing, establishing the Chen style reputation before recommending his uncle Chen Fake to take over. During WWII, he fought in anti-invasion militias and taught hand-to-hand combat.</p><p>During the turbulent cultural decades when Tai Chi was banned, he took massive political risks to secretly teach the youth in his private courtyard, single-handedly safeguarding the heritage. He is revered as the ultimate protector of the Tai Chi flame.</p>'
    }
  }
};

function initBiosModal() {
  const modal = document.getElementById('bio-modal');
  const closeBtn = document.getElementById('modal-close');
  const overlay = document.getElementById('bio-modal');

  // Trigger from figures-timeline too
  const figureCards = document.querySelectorAll('.figure-card.clickable');
  figureCards.forEach(card => {
    card.addEventListener('click', () => {
      // Find master key from onclick or text content
      const onclickAttr = card.getAttribute('onclick');
      if (onclickAttr) {
        const match = onclickAttr.match(/'([^']+)'/);
        if (match && match[1]) {
          showMasterDetails(match[1]);
        }
      }
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal();
      }
    });
  }

  // Keyboard close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });

  // Re-render open modal on language change
  document.addEventListener('langChanged', () => {
    if (modal.classList.contains('active') && modal.dataset.currentMaster) {
      fillModal(modal.dataset.currentMaster);
    }
  });
}

function showMasterDetails(masterKey) {
  const modal = document.getElementById('bio-modal');
  if (!modal || !masterBios[masterKey]) return;

  modal.dataset.currentMaster = masterKey;
  fillModal(masterKey);

  modal.classList.add('active');
  document.body.style.overflow = 'hidden'; // Lock background scroll
}

function fillModal(masterKey) {
  const master = masterBios[masterKey];
  const nameEl = document.getElementById('modal-name');
  const eraEl = document.getElementById('modal-era');
  const imgEl = document.getElementById('modal-img');
  const contentEl = document.getElementById('modal-content');

  if (nameEl) nameEl.textContent = master.name[currentLang] || master.name['zh'];
  if (eraEl) eraEl.textContent = master.era[currentLang] || master.era['zh'];
  if (imgEl) {
    imgEl.src = master.img;
    imgEl.alt = master.name[currentLang] || master.name['zh'];
  }
  if (contentEl) contentEl.innerHTML = master.bio[currentLang] || master.bio['zh'];
}

function closeModal() {
  const modal = document.getElementById('bio-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = ''; // Unlock background scroll
  }
}

/* ===== 7. CLASSICAL BACKGROUND MUSIC PLAYER (Web Audio API Pentatonic Guqin Synthesizer) ===== */
let audioCtx = null;
let masterGain = null;
let isPlaying = false;
let synthTimer = null;
let nextNoteTime = 0;

// F-pentatonic scale frequencies for a rich, warm, meditative atmosphere (F, G, A, C, D)
const pentatonicScale = [
  174.61, // F3 (Gong - Deep Bass)
  196.00, // G3 (Shang)
  220.00, // A3 (Jue)
  261.63, // C4 (Zhi - Middle C)
  293.66, // D4 (Yu)
  349.23, // F4 (Gong - Mid range)
  392.00, // G4 (Shang)
  440.00, // A4 (Jue)
  523.25, // C5 (Zhi)
  587.33, // D5 (Yu)
  698.46, // F5 (Gong - High range)
  783.99, // G5 (High Shang)
  880.00  // A5 (High Jue)
];

function initBgmPlayer() {
  const player = document.getElementById('bgm-player');
  if (!player) return;

  player.addEventListener('click', () => {
    toggleBgm();
  });
}

function playGuqinNote(frequency, time) {
  if (!audioCtx) return;

  // 1. Create Web Audio nodes
  const oscCore = audioCtx.createOscillator();   // Core warm silk string (Triangle)
  const oscBass = audioCtx.createOscillator();   // Deep resonant soundboard (Sine, 1 octave lower)
  const gainNode = audioCtx.createGain();        // Pluck volume envelope
  const filterNode = audioCtx.createBiquadFilter(); // Dynamic harmonic dampener

  // 2. Set up Oscillators
  oscCore.type = 'triangle';
  oscCore.frequency.setValueAtTime(frequency, time);

  oscBass.type = 'sine';
  oscBass.frequency.setValueAtTime(frequency / 2, time);

  // 3. Add Gentle finger vibrato (Yin-Nao 吟猱 technique)
  const lfo = audioCtx.createOscillator();
  const lfoGain = audioCtx.createGain();
  lfo.frequency.value = 3.8 + Math.random() * 1.5; // Natural vibrato rate between 3.8Hz and 5.3Hz
  lfoGain.gain.value = frequency * 0.012;         // Vibrato depth is ~1.2% of fundamental frequency

  lfo.connect(lfoGain);
  lfoGain.connect(oscCore.frequency);
  lfoGain.connect(oscBass.frequency);

  // 4. Dynamic lowpass filter to mimic warm wood silk decay (highs fade fast)
  filterNode.type = 'lowpass';
  filterNode.Q.setValueAtTime(1.2, time);
  filterNode.frequency.setValueAtTime(1400, time);
  filterNode.frequency.exponentialRampToValueAtTime(180, time + 2.2);

  // 5. Volume envelope (Sharp pluck attack + long organic decay)
  gainNode.gain.setValueAtTime(0, time);
  gainNode.gain.linearRampToValueAtTime(0.28, time + 0.025); // Plucking sound (25ms attack)
  gainNode.gain.exponentialRampToValueAtTime(0.001, time + 3.2); // Silk string ringing decay (3.2 seconds)

  // 6. Connect routing graph
  oscCore.connect(filterNode);
  oscBass.connect(filterNode);
  filterNode.connect(gainNode);
  gainNode.connect(masterGain);

  // 7. Start and Schedule Stops
  lfo.start(time);
  oscCore.start(time);
  oscBass.start(time);

  lfo.stop(time + 3.5);
  oscCore.stop(time + 3.5);
  oscBass.stop(time + 3.5);
}

function scheduleNextNotes() {
  if (!isPlaying) return;

  // Process any notes that need playing before the next lookahead window
  while (nextNoteTime < audioCtx.currentTime + 0.1) {
    const time = nextNoteTime;
    
    // 18% chance of a beautiful double-plucked dynamic dyad (perfect fifth or third interval)
    if (Math.random() < 0.18) {
      const rootIdx = Math.floor(Math.random() * (pentatonicScale.length - 4));
      const rootFreq = pentatonicScale[rootIdx];
      const harmonyFreq = pentatonicScale[rootIdx + 3 + Math.floor(Math.random() * 2)]; // 3rd or 4th scale degree
      
      playGuqinNote(rootFreq, time);
      // Play harmony note with a slight plucking time offset for organic humanized touch
      playGuqinNote(harmonyFreq, time + 0.04 + Math.random() * 0.04);
    } else {
      // Single plucked note
      const randFreq = pentatonicScale[Math.floor(Math.random() * pentatonicScale.length)];
      playGuqinNote(randFreq, time);
    }

    // Schedule next note time dynamically (organic pacing between 1.8 and 3.4 seconds)
    nextNoteTime += 1.8 + Math.random() * 1.6;
  }

  synthTimer = setTimeout(scheduleNextNotes, 45);
}

function toggleBgm() {
  const player = document.getElementById('bgm-player');
  if (!player) return;

  // Lazy initialization of AudioContext on user gesture (bypasses browser autoplay policy)
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);
  }

  if (isPlaying) {
    // Fade out volume smoothly to prevent click pops, then stop scheduling
    masterGain.gain.setValueAtTime(masterGain.gain.value, audioCtx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
    
    setTimeout(() => {
      if (!isPlaying) { // check if not resumed in the meantime
        clearTimeout(synthTimer);
      }
    }, 600);

    isPlaying = false;
    player.classList.remove('playing');
    updateBgmAriaLabel();
  } else {
    // Resume context if suspended by browser
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    isPlaying = true;
    nextNoteTime = audioCtx.currentTime + 0.05;
    
    // Smoothly fade in master volume to target Zen levels
    masterGain.gain.setValueAtTime(masterGain.gain.value, audioCtx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.35, audioCtx.currentTime + 0.8);
    
    scheduleNextNotes();
    player.classList.add('playing');
    updateBgmAriaLabel();
  }
}

/* ===== 8. INTERACTIVE TAI CHI KNOWLEDGE QUIZ ===== */
const quizQuestions = [
  {
    q: {
      zh: '根据武术史家唐豪、顾留馨等考证，太极拳的创始人是谁？',
      en: 'According to rigorous academic research, who is the founder of Tai Chi?'
    },
    options: {
      zh: ['武当道士 张三丰', '陈家沟宗师 陈王廷', '杨式太极 杨露禅', '陈家沟宗师 陈长兴'],
      en: ['Wudang Taoist Zhang Sanfeng', 'Chenjiagou Master Chen Wangting', 'Yang Style Founder Yang Luchan', 'Chenjiagou Master Chen Changxing']
    },
    answer: 1 // Chen Wangting
  },
  {
    q: {
      zh: '哪种太极拳流派以“舒展大方、动作柔和、速度均匀、不震不跳”著称且流传最广？',
      en: 'Which Tai Chi style is celebrated for being "stretched, elegant, gentle, and slow" and is the most widely practiced?'
    },
    options: {
      zh: ['保留原始技击的 陈式太极拳', '广泛流传健身的 杨式太极拳', '圈小敏捷紧凑的 武式太极拳', '融合八卦形意的 孙式太极拳'],
      en: ['Chen Style (preserving combat roots)', 'Yang Style (widely practiced for health)', 'Wu Style (compact and swift)', 'Sun Style (blending Bagua and Xingyi)']
    },
    answer: 1 // Yang Style
  },
  {
    q: {
      zh: '被宗师们尊称为“牌位大王”、打破陈氏“不传外姓”门规收杨露禅为徒的传奇宗师是？',
      en: 'Which master was nicknamed the "Tablet King" and broke the clan taboo to teach outsider Yang Luchan?'
    },
    options: {
      zh: ['陈王廷', '陈长兴', '陈清萍', '陈发科'],
      en: ['Chen Wangting', 'Chen Changxing', 'Chen Qingping', 'Chen Fake']
    },
    answer: 1 // Chen Changxing
  },
  {
    q: {
      zh: '杨式太极拳创始人，因在北京授拳“技惊群雄、大败强手且未逢敌手”而被尊称为什么？',
      en: 'What legendary title did Yang Style founder Yang Luchan earn in Beijing after remaining undefeated in matchups?'
    },
    options: {
      zh: ['“太极拳圣”', '“牌位大王”', '“杨无敌”', '“拳坛神手”'],
      en: ['"Martial Sage"', '"Tablet King"', '"Yang the Invincible"', '"Divine Fist"']
    },
    answer: 2 // Yang the Invincible
  },
  {
    q: {
      zh: '太极拳在哪一年被联合国教科文组织（UNESCO）正式列入人类非物质文化遗产代表作名录？',
      en: 'In which year was Tai Chi officially inscribed on the UNESCO Intangible Cultural Heritage List?'
    },
    options: {
      zh: ['2008年', '2015年', '2020年', '2022年'],
      en: ['2008', '2015', '2020', '2022']
    },
    answer: 2 // 2020
  }
];

let quizCurrentIndex = 0;
let quizScore = 0;
let selectedOptionIndex = null;

function initQuiz() {
  const retryBtn = document.getElementById('quiz-retry-btn');
  const nextBtn = document.getElementById('quiz-next-btn');

  if (nextBtn) {
    nextBtn.addEventListener('click', handleQuizNext);
  }

  if (retryBtn) {
    retryBtn.addEventListener('click', resetQuiz);
  }

  // Handle language change during quiz
  document.addEventListener('langChanged', () => {
    renderQuizQuestion();
    if (document.getElementById('quiz-result-card').style.display !== 'none') {
      renderQuizResult();
    }
  });

  resetQuiz();
}

function resetQuiz() {
  quizCurrentIndex = 0;
  quizScore = 0;
  selectedOptionIndex = null;

  document.getElementById('quiz-result-card').style.display = 'none';
  document.getElementById('quiz-card').style.display = 'block';
  document.getElementById('quiz-next-btn').style.display = 'none';

  renderQuizQuestion();
}

function renderQuizQuestion() {
  const card = document.getElementById('quiz-card');
  if (card.style.display === 'none') return;

  const currentQ = quizQuestions[quizCurrentIndex];
  
  // Progress bar
  const progressPercent = ((quizCurrentIndex) / quizQuestions.length) * 100;
  document.getElementById('quiz-progress').style.width = progressPercent + '%';

  // Question numbering
  const numEl = document.getElementById('quiz-q-num');
  if (currentLang === 'en') {
    numEl.textContent = `Question ${quizCurrentIndex + 1} of ${quizQuestions.length}`;
  } else {
    numEl.textContent = `第 ${quizCurrentIndex + 1} 题 / 共 ${quizQuestions.length} 题`;
  }

  // Question text
  const qEl = document.getElementById('quiz-question');
  qEl.textContent = currentQ.q[currentLang] || currentQ.q['zh'];

  // Options container
  const optionsContainer = document.getElementById('quiz-options');
  optionsContainer.innerHTML = '';

  selectedOptionIndex = null;
  document.getElementById('quiz-next-btn').style.display = 'none';

  currentQ.options[currentLang].forEach((optionText, idx) => {
    const optButton = document.createElement('div');
    optButton.className = 'quiz-option';
    optButton.textContent = optionText;

    optButton.addEventListener('click', () => {
      if (selectedOptionIndex !== null) return; // Prevent double clicking
      handleQuizAnswer(idx, optButton);
    });

    optionsContainer.appendChild(optButton);
  });
}

function handleQuizAnswer(idx, clickedElement) {
  selectedOptionIndex = idx;
  const currentQ = quizQuestions[quizCurrentIndex];
  const isCorrect = idx === currentQ.answer;

  // Highlight selected
  if (isCorrect) {
    clickedElement.classList.add('correct');
    quizScore++;
  } else {
    clickedElement.classList.add('wrong');
    // Highlight correct answer
    const options = document.querySelectorAll('.quiz-option');
    options[currentQ.answer].classList.add('correct');
  }

  // Update progress bar to reflect this question is answered
  const progressPercent = ((quizCurrentIndex + 1) / quizQuestions.length) * 100;
  document.getElementById('quiz-progress').style.width = progressPercent + '%';

  // Show Next Button
  const nextBtn = document.getElementById('quiz-next-btn');
  nextBtn.style.display = 'block';
}

function handleQuizNext() {
  quizCurrentIndex++;
  if (quizCurrentIndex >= quizQuestions.length) {
    showQuizResult();
  } else {
    renderQuizQuestion();
  }
}

function showQuizResult() {
  document.getElementById('quiz-card').style.display = 'none';
  document.getElementById('quiz-result-card').style.display = 'block';

  renderQuizResult();
}

function renderQuizResult() {
  const scoreNumEl = document.getElementById('quiz-score-num');
  scoreNumEl.textContent = quizScore;

  const badgeContainer = document.getElementById('quiz-badge');
  const badgeDescEl = document.getElementById('quiz-badge-desc');

  let badgeClass = '';
  let badgeTitle = '';
  let badgeDesc = '';

  if (quizScore === 5) {
    badgeClass = 'badge-grandmaster';
    badgeTitle = currentLang === 'en' ? '🏆 Tai Chi Grandmaster' : '🏆 太极一代宗师';
    badgeDesc = currentLang === 'en' 
      ? 'Outstanding! You answered all questions correctly. You possess profound, grandmaster-level understanding of Tai Chi\'s six-hundred-year historical epic and inner philosophies!' 
      : '旷古绝今！您回答对了所有的题目。您对太极拳六百年传承史、演变谱系与阴阳合一的养生哲学拥有宗师级的深厚理解！';
  } else if (quizScore === 3 || quizScore === 4) {
    badgeClass = 'badge-expert';
    badgeTitle = currentLang === 'en' ? '🌿 Tai Chi Expert' : '🌿 太极拳界名家';
    badgeDesc = currentLang === 'en'
      ? 'Excellent work! You answered most questions correctly. You hold a highly commendable, comprehensive grasp of primary lineage and historic milestones!'
      : '超凡脱俗！您答对了大半题目。您对太极流派脉络、历史代表宗师以及传播演变有着非常全面且扎实的认知！';
  } else if (quizScore === 1 || quizScore === 2) {
    badgeClass = 'badge-disciple';
    badgeTitle = currentLang === 'en' ? '🔥 Tai Chi Disciple' : '🔥 太极入门新秀';
    badgeDesc = currentLang === 'en'
      ? 'Good effort! You answered some questions correctly. Tai Chi history is deep and wide. We encourage you to scroll up and review the lineage and Masters timelines again!'
      : '初窥门径！您答对了一些基础历史题。太极历史博大精深，建议您返回上方重新浏览流派和人物长廊，积攒功力，重整旗鼓！';
  } else {
    badgeClass = 'badge-enthusiast';
    badgeTitle = currentLang === 'en' ? '💭 Tai Chi Enthusiast' : '💭 太极拳爱好者';
    badgeDesc = currentLang === 'en'
      ? 'Thank you for taking the quiz! Tai Chi history is full of fascinating stories. Let\'s retry the quiz to test your memory and expand your horizons!'
      : '感谢您的参与！太极史渊远浩瀚。别气馁，点击下方按钮重试，再次探索这门融汇百家、沟通天地的活拳术史吧！';
  }

  badgeContainer.className = `quiz-badge ${badgeClass}`;
  badgeContainer.textContent = badgeTitle;
  badgeDescEl.textContent = badgeDesc;
}

function updateBgmAriaLabel() {
  const player = document.getElementById('bgm-player');
  if (!player) return;

  if (isPlaying) {
    player.setAttribute('aria-label', currentLang === 'en' ? 'Pause background music' : '暂停背景音乐');
  } else {
    player.setAttribute('aria-label', currentLang === 'en' ? 'Play background music' : '播放背景音乐');
  }
}

function initAccessibility() {
  // 1. Setup keyboard focus and enter/space activations for custom div buttons
  const selectors = [
    '.origin-card',
    '.figure-card.clickable',
    '.tree-node.clickable',
    '#bgm-player'
  ];

  selectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(el => {
      // Set role and tabindex dynamically if they aren't in HTML
      if (!el.hasAttribute('role')) {
        el.setAttribute('role', 'button');
      }
      if (!el.hasAttribute('tabindex')) {
        el.setAttribute('tabindex', '0');
      }
      if (selector !== '#bgm-player') {
        el.setAttribute('aria-haspopup', 'dialog');
      }

      // Add keydown listener to simulate click on Enter or Space
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.keyCode === 13 || e.keyCode === 32) {
          e.preventDefault();
          el.click();
        }
      });
    });
  });

  // 2. Global Escape key handling to close any active modal popup (bulletproof)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27) {
      const modal = document.getElementById('bio-modal');
      if (modal && modal.classList.contains('active')) {
        closeModal();
      }
    }
  });
}
