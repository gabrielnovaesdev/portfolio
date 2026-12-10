/* Idiomas do site: português (padrão), inglês e espanhol.
   O idioma vem de ?lang= na URL, da última escolha (localStorage) ou do idioma do navegador.
   A troca acontece sem recarregar: I18N.set() muda o idioma e o main.js anima os textos.
   Textos fixos do HTML usam data-i18n (conteúdo), data-i18n-attr ("atributo:chave; ...") e data-i18n-btn (botões).
   Textos montados pelo main.js (serviços, etapas, dúvidas, projetos, mensagens do formulário) vêm de I18N.data e I18N.t.
   A política de privacidade continua só em português. */
window.I18N = (() => {
  const LANGS = ["pt", "en", "es"];
  const HTML_LANG = { pt: "pt-BR", en: "en", es: "es" };
  const OG_LOCALE = { pt: "pt_BR", en: "en_US", es: "es_ES" };

  const dict = {
    pt: {
      "meta.desc": "Portfólio de Gabriel Novaes: sites, lojas virtuais e aplicativos com movimento, da primeira conversa ao site no ar.",
      "skip": "Pular para o conteúdo",
      "lang.label": "Idioma",
      "nav.label": "Seções",
      "nav.projects": "Projetos",
      "nav.services": "Serviços",
      "nav.process": "Processo",
      "nav.faq": "Dúvidas",
      "logo.home": "Gabriel Novaes, início",
      "logo.top": "Gabriel Novaes, voltar ao início",
      "loader.hello": "Bem-vindo ao portfólio de",
      "hero.title": "Transformo ideias<br /> em experiências<br /> inesquecíveis",
      "hero.cta": "Pedir orçamento",
      "hero.side1": "Design, código<br />e movimento",
      "work.title": "Projetos<br />selecionados",
      "work.eyebrow": (n) => `${String(n).padStart(2, "0")} projeto${n === 1 ? "" : "s"} · do briefing ao deploy`,
      "work.no": "Nº {n}",
      "work.jump": "Ir para o projeto {n}: {name}",
      "work.pause": "Pausar vídeos",
      "work.play": "Reproduzir vídeos",
      "work.open": "Abrir {name}",
      "work.visit": "Ver o site",
      "why.title": "Por que trabalhar comigo?",
      "why.sub": "Do mesmo jeito que fiz para a Rosazul e a Pizzaria Cinthya",
      "why.1t": "Prazo em dias",
      "why.1p": "Página de venda no ar em poucos dias. Você acompanha tudo por um link, desde o primeiro rascunho.",
      "why.2t": "Movimento que não pesa",
      "why.2p": "Animações que deixam o site marcante e continuam abrindo rápido no celular, mesmo com internet lenta.",
      "why.3t": "IA trabalhando por você",
      "why.3p": "Uso IA para entregar mais rápido e com menos erros, e coloco atendimento automático no seu site quando isso trouxer cliente.",
      "reel.aria": "Reel de Gabriel Novaes",
      "reel.h": "Do código à entrega",
      "reel.l": "Do código",
      "reel.r": "à entrega",
      "services.title": "Do rascunho ao site<br />em dias, não meses",
      "services.text": "Páginas de venda prontas em poucos dias, sites e lojas com Pix em duas a quatro semanas. Animação, 3D e IA entram quando ajudam a vender, nunca só para enfeitar.",
      "stack.title": "O que roda por trás de cada animação.",
      "process.title": "Do primeiro papo ao site no&nbsp;ar, passo a passo",
      "process.c1": "Oi, Gabriel! Tenho uma ideia de site, mas não sei por onde começar.",
      "process.c2": "Gostei! E o visual, como você chega nele?",
      "process.c3": "Curti a proposta. Pode seguir!",
      "process.c4": "Vi pelo link, está ficando incrível. Só queria mudar uns detalhes.",
      "process.c5": "Agora sim, ficou do jeito que eu imaginei!",
      "process.status": "Respondo em até um dia útil",
      "process.input": "Conte sua ideia…",
      "process.alt": "Prefere falar agora?",
      "process.wa": "Chamar no WhatsApp",
      "faq.title": "Perguntas frequentes",
      "footer.cta": "Pronto para tirar sua ideia do papel?",
      "contact": "Fale comigo",
      "privacy": "Política de privacidade",
      "modal.close": "Fechar",
      "modal.sub": "Conte sua ideia em poucas linhas. Respondo em até um dia útil.",
      "modal.channels": "Prefere falar direto?",
      "form.name": "Seu nome*",
      "form.email": "E-mail*",
      "form.subject": "Assunto*",
      "form.message": "Mensagem*",
      "form.send": "Enviar",
      "form.sending": "Enviando...",
      "form.note": "Seus dados servem só para responder à sua mensagem.",
      "form.ok": "Mensagem enviada! Respondo em breve.",
      "form.fill": "Preencha todos os campos para enviar.",
      "form.emailBad": "Confira o seu e-mail.",
      "form.err": "Não foi possível enviar agora. Tente de novo em instantes.",
      "form.wait": (n) => `Aguarde ${n} segundo${n > 1 ? "s" : ""} para enviar outra mensagem.`,
      "form.limit": (n, m) => `Você já enviou ${n} mensagens. Tente de novo em ${m} minuto${m > 1 ? "s" : ""}.`,
      "wa.text": "Olá, Gabriel! Conheci seu trabalho pelo seu portfólio e me interessei pelos seus serviços. Tenho um projeto em mente e gostaria de conversar sobre um orçamento.",
    },
    en: {
      "meta.desc": "Gabriel Novaes's portfolio: websites, online stores and apps with motion, from the first chat to launch.",
      "skip": "Skip to content",
      "lang.label": "Language",
      "nav.label": "Sections",
      "nav.projects": "Work",
      "nav.services": "Services",
      "nav.process": "Process",
      "nav.faq": "FAQ",
      "logo.home": "Gabriel Novaes, home",
      "logo.top": "Gabriel Novaes, back to top",
      "loader.hello": "Welcome to the portfolio of",
      "hero.title": "I turn ideas into<br /> unforgettable<br /> experiences",
      "hero.cta": "Get a quote",
      "hero.side1": "Design, code<br />and motion",
      "work.title": "Selected<br />work",
      "work.eyebrow": (n) => `${String(n).padStart(2, "0")} project${n === 1 ? "" : "s"} · from brief to deploy`,
      "work.no": "No. {n}",
      "work.jump": "Go to project {n}: {name}",
      "work.pause": "Pause videos",
      "work.play": "Play videos",
      "work.open": "Open {name}",
      "work.visit": "Visit the site",
      "why.title": "Why work with me?",
      "why.sub": "The same way I did for Rosazul and Pizzaria Cinthya",
      "why.1t": "Deadlines in days",
      "why.1p": "A sales page live in a few days. You follow everything through a link, from the very first draft.",
      "why.2t": "Motion that stays light",
      "why.2p": "Animations that make the site memorable and still load fast on mobile, even on a slow connection.",
      "why.3t": "AI working for you",
      "why.3p": "I use AI to deliver faster and with fewer mistakes, and I add automated support to your site when it brings in customers.",
      "reel.aria": "Gabriel Novaes reel",
      "reel.h": "From code to delivery",
      "reel.l": "From code",
      "reel.r": "to delivery",
      "services.title": "From draft to live<br />in days, not months",
      "services.text": "Sales pages ready in a few days, websites and stores with Pix in two to four weeks. Animation, 3D and AI come in when they help you sell, never just for decoration.",
      "stack.title": "What runs behind every animation.",
      "process.title": "From the first chat to launch, step by step",
      "process.c1": "Hi Gabriel! I have an idea for a website, but I don't know where to start.",
      "process.c2": "Sounds good! And the look, how do you get there?",
      "process.c3": "Love the proposal. Go ahead!",
      "process.c4": "Saw it through the link, it's looking amazing. I'd just like to change a few details.",
      "process.c5": "Now that's it, it looks exactly how I pictured it!",
      "process.status": "I reply within one business day",
      "process.input": "Tell me your idea…",
      "process.alt": "Rather talk now?",
      "process.wa": "Message me on WhatsApp",
      "faq.title": "Frequently asked questions",
      "footer.cta": "Ready to bring your idea to life?",
      "contact": "Let's talk",
      "privacy": "Privacy policy (in Portuguese)",
      "modal.close": "Close",
      "modal.sub": "Tell me about your idea in a few lines. I reply within one business day.",
      "modal.channels": "Prefer to talk directly?",
      "form.name": "Your name*",
      "form.email": "Email*",
      "form.subject": "Subject*",
      "form.message": "Message*",
      "form.send": "Send",
      "form.sending": "Sending...",
      "form.note": "Your details are only used to reply to your message.",
      "form.ok": "Message sent! I'll get back to you soon.",
      "form.fill": "Please fill in every field to send.",
      "form.emailBad": "Please check your email.",
      "form.err": "Couldn't send right now. Please try again in a moment.",
      "form.wait": (n) => `Please wait ${n} second${n > 1 ? "s" : ""} before sending another message.`,
      "form.limit": (n, m) => `You've already sent ${n} messages. Try again in ${m} minute${m > 1 ? "s" : ""}.`,
      "wa.text": "Hi Gabriel! I came across your work through your portfolio and I'm interested in your services. I have a project in mind and would love to talk about a quote.",
    },
    es: {
      "meta.desc": "Portafolio de Gabriel Novaes: sitios web, tiendas online y aplicaciones con movimiento, de la primera conversación al sitio publicado.",
      "skip": "Saltar al contenido",
      "lang.label": "Idioma",
      "nav.label": "Secciones",
      "nav.projects": "Proyectos",
      "nav.services": "Servicios",
      "nav.process": "Proceso",
      "nav.faq": "Preguntas",
      "logo.home": "Gabriel Novaes, inicio",
      "logo.top": "Gabriel Novaes, volver al inicio",
      "loader.hello": "Bienvenido al portafolio de",
      "hero.title": "Transformo ideas<br /> en experiencias<br /> inolvidables",
      "hero.cta": "Pedir presupuesto",
      "hero.side1": "Diseño, código<br />y movimiento",
      "work.title": "Proyectos<br />seleccionados",
      "work.eyebrow": (n) => `${String(n).padStart(2, "0")} proyecto${n === 1 ? "" : "s"} · del briefing al deploy`,
      "work.no": "Nº {n}",
      "work.jump": "Ir al proyecto {n}: {name}",
      "work.pause": "Pausar videos",
      "work.play": "Reproducir videos",
      "work.open": "Abrir {name}",
      "work.visit": "Ver el sitio",
      "why.title": "¿Por qué trabajar conmigo?",
      "why.sub": "Igual que lo hice para Rosazul y la Pizzería Cinthya",
      "why.1t": "Plazos en días",
      "why.1p": "Página de venta publicada en pocos días. Sigues todo por un enlace, desde el primer borrador.",
      "why.2t": "Movimiento que no pesa",
      "why.2p": "Animaciones que hacen el sitio memorable y siguen abriendo rápido en el celular, incluso con internet lenta.",
      "why.3t": "IA trabajando para ti",
      "why.3p": "Uso IA para entregar más rápido y con menos errores, y pongo atención automática en tu sitio cuando eso trae clientes.",
      "reel.aria": "Reel de Gabriel Novaes",
      "reel.h": "Del código a la entrega",
      "reel.l": "Del código",
      "reel.r": "a la entrega",
      "services.title": "Del borrador al sitio<br />en días, no meses",
      "services.text": "Páginas de venta listas en pocos días, sitios y tiendas con Pix en dos a cuatro semanas. Animación, 3D e IA entran cuando ayudan a vender, nunca solo para adornar.",
      "stack.title": "Lo que corre detrás de cada animación.",
      "process.title": "De la primera charla al sitio publicado, paso a paso",
      "process.c1": "¡Hola, Gabriel! Tengo una idea de sitio, pero no sé por dónde empezar.",
      "process.c2": "¡Me gusta! ¿Y el diseño, cómo llegas a él?",
      "process.c3": "Me encantó la propuesta. ¡Adelante!",
      "process.c4": "Lo vi por el enlace, está quedando increíble. Solo quería cambiar unos detalles.",
      "process.c5": "¡Ahora sí, quedó tal como lo imaginé!",
      "process.status": "Respondo en hasta un día hábil",
      "process.input": "Cuéntame tu idea…",
      "process.alt": "¿Prefieres hablar ahora?",
      "process.wa": "Escribirme por WhatsApp",
      "faq.title": "Preguntas frecuentes",
      "footer.cta": "¿Listo para hacer realidad tu idea?",
      "contact": "Hablemos",
      "privacy": "Política de privacidad (en portugués)",
      "modal.close": "Cerrar",
      "modal.sub": "Cuéntame tu idea en pocas líneas. Respondo en un día hábil.",
      "modal.channels": "¿Prefieres hablar directo?",
      "form.name": "Tu nombre*",
      "form.email": "Correo*",
      "form.subject": "Asunto*",
      "form.message": "Mensaje*",
      "form.send": "Enviar",
      "form.sending": "Enviando...",
      "form.note": "Tus datos solo se usan para responder a tu mensaje.",
      "form.ok": "¡Mensaje enviado! Te respondo pronto.",
      "form.fill": "Completa todos los campos para enviar.",
      "form.emailBad": "Revisa tu correo.",
      "form.err": "No se pudo enviar ahora. Inténtalo de nuevo en unos instantes.",
      "form.wait": (n) => `Espera ${n} segundo${n > 1 ? "s" : ""} para enviar otro mensaje.`,
      "form.limit": (n, m) => `Ya enviaste ${n} mensajes. Inténtalo de nuevo en ${m} minuto${m > 1 ? "s" : ""}.`,
      "wa.text": "¡Hola, Gabriel! Conocí tu trabajo a través de tu portafolio y me interesan tus servicios. Tengo un proyecto en mente y me gustaría hablar sobre un presupuesto.",
    },
  };

  const data = {
    pt: {
      services: [
        { title: "Sites Sob Medida", items: ["Sites para empresas", "Páginas de venda", "Visual único para a sua marca", "Perfeito em qualquer tela"] },
        { title: "Movimento & Animação", items: ["Animações ao rolar a página", "Navegação suave", "Detalhes que reagem ao toque", "Vídeos dentro do site"] },
        { title: "Experiências em 3D", items: ["Produtos em 3D no site", "Cenas que seguem o mouse", "Objetos para girar e explorar", "Leve e rápido de abrir"] },
        { title: "Lojas & Apps", items: ["Lojas virtuais completas", "Pagamento via Pix", "Aplicativos para celular", "Painel para gerenciar o negócio"] },
        { title: "IA no seu Negócio", items: ["Atendimento automático 24h", "Menos tarefas repetitivas", "Assistentes que respondem clientes", "Ideias testadas em poucos dias"] },
      ],
      steps: [
        { name: "Conversa", role: "Etapa 01 · Primeiro contato", quote: "Começa por aqui mesmo! A gente bate um papo sobre o seu negócio, o seu público e o que o site precisa resolver. Você sai dessa conversa com objetivo, prazo e escopo bem definidos." },
        { name: "Direção", role: "Etapa 02 · Proposta visual", quote: "Reúno referências e te mostro uma primeira proposta: letras, cores e o estilo de movimento que combina com a sua marca. Assim você vê a cara do site antes de ele começar a ser construído." },
        { name: "Construção", role: "Etapa 03 · Criação do site", quote: "Bora! Agora eu construo o site, com animações, 3D quando fizer sentido e versão para celular. Te mando um link para você acompanhar cada avanço." },
        { name: "Ajustes", role: "Etapa 04 · Revisão", quote: "Claro, essa é a hora. Revisamos juntos cada parte e eu ajusto textos e detalhes até ficar do jeito que você imaginou." },
        { name: "No ar", role: "Etapa 05 · Lançamento", quote: "Então vamos publicar! Coloco o site no ar com o seu endereço, pronto para aparecer no Google e abrir rápido. Depois do lançamento, continuo por perto para o que você precisar." },
      ],
      faq: [
        ["Quem é o Gabriel e que tipo de projeto você aceita?", "Sou desenvolvedor e crio sites para empresas, páginas de venda, lojas virtuais e aplicativos. Meu foco é entregar algo bonito, rápido e fácil de usar, que ajude o seu negócio a vender e a ser lembrado."],
        ["Quanto tempo leva para o meu site ficar pronto?", "Uma página de venda costuma ficar pronta em poucos dias. Sites com várias páginas, efeitos em 3D ou loja virtual levam de duas a quatro semanas, dependendo do tamanho do projeto, do material que você já tem e das rodadas de ajuste."],
        ["Você trabalha com o design ou o conteúdo que eu já tenho?", "Sim. Se você já tem logo, cores, textos, fotos ou até um visual pronto, eu aproveito tudo e dou vida a isso no site. Se ainda não tem, criamos juntos do zero. Nos dois casos, o resultado final vai ter a cara da sua marca."],
        ["O site vai abrir rápido e funcionar bem no celular?", "Sim. Cada site é pensado primeiro para o celular, com imagens e vídeos leves para abrir rápido mesmo com internet mais lenta. As animações são ajustadas para rodar suaves em qualquer aparelho."],
        ["Como funciona o orçamento?", "Começa com uma conversa rápida para eu entender o que você precisa. Depois envio uma proposta com valor, prazo e tudo o que está incluso, sem surpresas no meio do caminho."],
      ],
      kinds: {},
    },
    en: {
      services: [
        { title: "Custom Websites", items: ["Company websites", "Sales pages", "A unique look for your brand", "Perfect on any screen"] },
        { title: "Motion & Animation", items: ["Scroll animations", "Smooth navigation", "Details that react to touch", "Videos inside the site"] },
        { title: "3D Experiences", items: ["3D products on your site", "Scenes that follow the mouse", "Objects to spin and explore", "Light and fast to load"] },
        { title: "Stores & Apps", items: ["Complete online stores", "Pix payments", "Mobile apps", "A dashboard to run your business"] },
        { title: "AI for your Business", items: ["24/7 automated support", "Fewer repetitive tasks", "Assistants that answer customers", "Ideas tested in a few days"] },
      ],
      steps: [
        { name: "Conversation", role: "Step 01 · First contact", quote: "Right here is the place to start! We talk about your business, your audience and what the site needs to solve. You leave that chat with a clear goal, timeline and scope." },
        { name: "Direction", role: "Step 02 · Visual proposal", quote: "I gather references and show you a first proposal: fonts, colors and the style of motion that fits your brand. That way you see what the site will look like before it's built." },
        { name: "Build", role: "Step 03 · Building the site", quote: "Let's go! Now I build the site, with animations, 3D when it makes sense and a mobile version. I'll send you a link so you can follow every step." },
        { name: "Refinements", role: "Step 04 · Review", quote: "Of course, this is the moment. We review every part together and I adjust copy and details until it looks the way you imagined." },
        { name: "Live", role: "Step 05 · Launch", quote: "Then let's launch! I put the site live on your domain, ready to show up on Google and load fast. After launch, I'm still around for whatever you need." },
      ],
      faq: [
        ["Who is Gabriel and what kind of projects do you take on?", "I'm a developer who builds websites for companies, sales pages, online stores and apps. My focus is delivering something beautiful, fast and easy to use that helps your business sell and be remembered."],
        ["How long until my website is ready?", "A sales page is usually ready in a few days. Multi-page sites, 3D effects or online stores take two to four weeks, depending on the size of the project, the material you already have and the rounds of revisions."],
        ["Can you work with the design or content I already have?", "Yes. If you already have a logo, colors, copy, photos or even a finished design, I use all of it and bring it to life on the site. If you don't, we create it together from scratch. Either way, the final result will look like your brand."],
        ["Will the site load fast and work well on mobile?", "Yes. Every site is designed mobile-first, with light images and videos so it loads fast even on slower connections. Animations are tuned to run smoothly on any device."],
        ["How does the quote work?", "It starts with a quick chat so I understand what you need. Then I send a proposal with price, timeline and everything included, with no surprises along the way."],
      ],
      kinds: {
        hubclass: "Sales page · Education",
        rosazul: "Company website · Health",
        pizzaria: "Website · Restaurant",
        bmw: "Product page · Automotive",
        monolito: "Company website · Architecture",
        novaestore: "Online store · Games",
        orbita: "Product showcase · Technology",
        nebula: "Digital studio · Interactive",
        oliverstore: "Event page · Retail",
      },
      tags: {
        hubclass: "A Black Friday built to sell.",
        rosazul: "Care starts on the website.",
        pizzaria: "Since 1990, now on screen too.",
        bmw: "A full lap driven by the scroll.",
        monolito: "Architecture in 3D, right in the browser.",
        novaestore: "From catalog to Pix in a few clicks.",
        orbita: "Every iPhone in motion.",
        nebula: "A 3D orb without any framework.",
        oliverstore: "The Christmas live starts on the site.",
      },
      descs: {
        hubclass: "Black Friday landing page for Hub Academy, the course platform for the mobile market, with brand videos and direct calls to buy.",
        rosazul: "Website for Rosazul, a multidisciplinary clinic and inclusive school in Vila Isabel since 1992, with its therapies, the school and WhatsApp contact.",
        pizzaria: "Landing page for Restaurante e Pizzaria Cinthya, an all-you-can-eat pasta spot in Nova Iguaçu since 1990, with the family's story and real customer reviews.",
        bmw: "A scroll-driven tour of the BMW M3 Competition: the video turns the car, opens the door and shows every detail with the official specs.",
        monolito: "Website for an architecture studio, with a 3D scene modeled in Blender and rendered live in the browser.",
        novaestore: "Online store for games and digital activations, with catalog, cart and Pix checkout.",
        orbita: "Showcase for the iPhone 17 line that presents each device in motion, the way Apple does.",
        nebula: "A fictional digital experience studio with an interactive 3D orb, no framework: just HTML, CSS and JavaScript.",
        oliverstore: "Landing page for Oliver Store's Christmas Mega Live, an iPhone shop in Rio, with a countdown, a 3D iPhone you can turn in your hand and sign-up for the VIP group.",
      },
    },
    es: {
      services: [
        { title: "Sitios a Medida", items: ["Sitios para empresas", "Páginas de venta", "Un estilo único para tu marca", "Perfecto en cualquier pantalla"] },
        { title: "Movimiento & Animación", items: ["Animaciones al hacer scroll", "Navegación fluida", "Detalles que reaccionan al toque", "Videos dentro del sitio"] },
        { title: "Experiencias en 3D", items: ["Productos en 3D en tu sitio", "Escenas que siguen el mouse", "Objetos para girar y explorar", "Ligero y rápido de abrir"] },
        { title: "Tiendas & Apps", items: ["Tiendas online completas", "Pagos con Pix", "Aplicaciones para celular", "Panel para gestionar tu negocio"] },
        { title: "IA en tu Negocio", items: ["Atención automática 24h", "Menos tareas repetitivas", "Asistentes que responden a clientes", "Ideas probadas en pocos días"] },
      ],
      steps: [
        { name: "Conversación", role: "Etapa 01 · Primer contacto", quote: "¡Se empieza justo aquí! Charlamos sobre tu negocio, tu público y lo que el sitio necesita resolver. Sales de esa charla con el objetivo, el plazo y el alcance bien definidos." },
        { name: "Dirección", role: "Etapa 02 · Propuesta visual", quote: "Reúno referencias y te muestro una primera propuesta: tipografías, colores y el estilo de movimiento que combina con tu marca. Así ves la cara del sitio antes de que se empiece a construir." },
        { name: "Construcción", role: "Etapa 03 · Creación del sitio", quote: "¡Vamos! Ahora construyo el sitio, con animaciones, 3D cuando tiene sentido y versión para celular. Te mando un enlace para que sigas cada avance." },
        { name: "Ajustes", role: "Etapa 04 · Revisión", quote: "Claro, este es el momento. Revisamos juntos cada parte y ajusto textos y detalles hasta que quede como lo imaginaste." },
        { name: "Publicado", role: "Etapa 05 · Lanzamiento", quote: "¡Entonces publiquemos! Pongo el sitio en línea con tu dominio, listo para aparecer en Google y abrir rápido. Después del lanzamiento sigo cerca para lo que necesites." },
      ],
      faq: [
        ["¿Quién es Gabriel y qué tipo de proyectos aceptas?", "Soy desarrollador y creo sitios para empresas, páginas de venta, tiendas online y aplicaciones. Mi foco es entregar algo bonito, rápido y fácil de usar, que ayude a tu negocio a vender y a ser recordado."],
        ["¿Cuánto tarda mi sitio en estar listo?", "Una página de venta suele estar lista en pocos días. Los sitios con varias páginas, efectos en 3D o tienda online llevan de dos a cuatro semanas, según el tamaño del proyecto, el material que ya tienes y las rondas de ajustes."],
        ["¿Trabajas con el diseño o el contenido que ya tengo?", "Sí. Si ya tienes logo, colores, textos, fotos o incluso un diseño listo, aprovecho todo y le doy vida en el sitio. Si aún no lo tienes, lo creamos juntos desde cero. En ambos casos, el resultado final tendrá la cara de tu marca."],
        ["¿El sitio abrirá rápido y funcionará bien en el celular?", "Sí. Cada sitio se piensa primero para el celular, con imágenes y videos livianos para abrir rápido incluso con internet más lenta. Las animaciones se ajustan para funcionar suaves en cualquier dispositivo."],
        ["¿Cómo funciona el presupuesto?", "Empieza con una charla rápida para entender lo que necesitas. Después te envío una propuesta con precio, plazo y todo lo que incluye, sin sorpresas en el camino."],
      ],
      kinds: {
        hubclass: "Página de ventas · Educación",
        rosazul: "Sitio institucional · Salud",
        pizzaria: "Sitio · Restaurante",
        bmw: "Página de producto · Automotriz",
        monolito: "Sitio institucional · Arquitectura",
        novaestore: "Tienda online · Videojuegos",
        orbita: "Vitrina de producto · Tecnología",
        nebula: "Estudio digital · Interactivo",
        oliverstore: "Página de evento · Comercio",
      },
      tags: {
        hubclass: "Un Black Friday hecho para vender.",
        rosazul: "El cuidado empieza en el sitio.",
        pizzaria: "Desde 1990, ahora también en pantalla.",
        bmw: "Una vuelta entera guiada por el scroll.",
        monolito: "Arquitectura en 3D, directo en el navegador.",
        novaestore: "Del catálogo al Pix en pocos clics.",
        orbita: "Cada iPhone en movimiento.",
        nebula: "Un orbe 3D sin ningún framework.",
        oliverstore: "El live de Navidad empieza en el sitio.",
      },
      descs: {
        hubclass: "Landing de Black Friday de Hub Academy, la plataforma de cursos del mercado móvil, con videos de la marca y llamados directos a la compra.",
        rosazul: "Sitio de Rosazul, clínica multidisciplinaria y escuela inclusiva en Vila Isabel desde 1992, con las terapias, la escuela y el contacto por WhatsApp.",
        pizzaria: "Landing del Restaurante y Pizzería Cinthya, rodizio de pastas desde 1990 en Nova Iguaçu, con la historia de la familia y reseñas reales de clientes.",
        bmw: "Un recorrido por el BMW M3 Competition guiado por el scroll: el video gira el auto, abre la puerta y muestra cada detalle con la ficha oficial.",
        monolito: "Sitio de un estudio de arquitectura con la escena 3D modelada en Blender y renderizada en vivo en el navegador.",
        novaestore: "Tienda online de videojuegos y activaciones digitales con catálogo, carrito y pago con Pix.",
        orbita: "Vitrina de la línea iPhone 17 que presenta cada equipo en movimiento, al estilo de Apple.",
        nebula: "Estudio ficticio de experiencias digitales con un orbe 3D interactivo, sin framework: solo HTML, CSS y JavaScript.",
        oliverstore: "Landing del Mega Live de Navidad de Oliver Store, tienda de iPhones en Río, con cuenta regresiva, un iPhone 3D para girar en la mano y la entrada al Grupo VIP.",
      },
    },
  };

  // Escolha do idioma: ?lang= > última escolha > idioma do navegador > português
  const pick = () => {
    const fromUrl = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(fromUrl)) return fromUrl;
    try {
      const saved = localStorage.getItem("gn-lang");
      if (LANGS.includes(saved)) return saved;
    } catch {}
    const nav = (navigator.languages || [navigator.language || ""]).map((l) => l.slice(0, 2).toLowerCase());
    return nav.find((l) => LANGS.includes(l)) || "pt";
  };
  let lang = pick();

  const t = (key, ...args) => {
    const v = dict[lang][key] ?? dict.pt[key] ?? key;
    if (typeof v === "function") return v(...args);
    const vars = args[0] || {};
    return v.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
  };

  // Idioma da página e textos de compartilhamento
  const meta = () => {
    document.documentElement.lang = HTML_LANG[lang];
    document.querySelector('meta[name="description"]')?.setAttribute("content", t("meta.desc"));
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", t("meta.desc"));
    document.querySelector('meta[name="twitter:description"]')?.setAttribute("content", t("meta.desc"));
    document.querySelector('meta[property="og:locale"]')?.setAttribute("content", OG_LOCALE[lang]);
  };
  // Atributos (aria-label, placeholder): trocam na hora, sem animação
  const applyAttrs = () => {
    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(";").forEach((pair) => {
        const [attr, key] = pair.split(":").map((x) => x.trim());
        if (attr && key) el.setAttribute(attr, t(key));
      });
    });
  };
  const markSwitch = () => {
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  };

  // Primeira pintura: o HTML vem em português; nos outros idiomas os textos trocam antes de aparecer
  meta();
  markSwitch();
  if (lang !== "pt") {
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-btn]").forEach((el) => { el.dataset.btn = t(el.dataset.i18nBtn); });
    applyAttrs();
  }

  return {
    get lang() { return lang; },
    get data() { return data[lang]; },
    langs: LANGS,
    t,
    kind: (p) => data[lang].kinds[p.slug] || p.kind,
    desc: (p) => (data[lang].descs || {})[p.slug] || p.description || "",
    tag: (p) => (data[lang].tags || {})[p.slug] || p.tag || "",
    // Troca o idioma sem recarregar; quem anima os textos é o main.js
    set(next) {
      if (!LANGS.includes(next) || next === lang) return false;
      lang = next;
      try { localStorage.setItem("gn-lang", next); } catch {}
      const url = new URL(location.href);
      if (url.searchParams.has("lang")) { url.searchParams.delete("lang"); history.replaceState(null, "", url); }
      meta();
      applyAttrs();
      markSwitch();
      return true;
    },
  };
})();
