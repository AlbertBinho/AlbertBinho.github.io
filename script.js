/* =========================================================
   ALBERT.DEV — JAVASCRIPT PRINCIPAL
   Tecnologia • Administração • Desenvolvimento • IA
   ========================================================= */

"use strict";

(() => {

    const $ = (selector, scope = document) =>
        scope.querySelector(selector);

    const $$ = (selector, scope = document) =>
        [...scope.querySelectorAll(selector)];

    /* =====================================================
       UTILITÁRIOS
       ===================================================== */

    function showToast(message) {
        const toast = $("#toast");

        if (!toast) return;

        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(showToast.timer);

        showToast.timer = setTimeout(() => {
            toast.classList.remove("show");
        }, 3200);
    }

    function safeStorageGet(key) {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    }

    function safeStorageSet(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch {
            // O funcionamento principal não depende do armazenamento.
        }
    }

    function addOutput(element, message, className = "") {
        if (!element) return;

        const paragraph = document.createElement("p");

        if (className) {
            paragraph.className = className;
        }

        paragraph.textContent = message;
        element.appendChild(paragraph);
        element.scrollTop = element.scrollHeight;
    }

    /* =====================================================
       TEMA
       ===================================================== */

    function setupTheme() {
        const button = $("#themeToggle");

        if (!button) return;

        const savedTheme = safeStorageGet("albert-theme");

        if (savedTheme === "light") {
            document.body.classList.add("light-theme");
        }

        function updateButton() {
            const light = document.body.classList.contains("light-theme");
            const icon = $("i", button);

            if (icon) {
                icon.className = light
                    ? "fas fa-moon"
                    : "fas fa-sun";
            }

            button.setAttribute(
                "aria-label",
                light ? "Ativar tema escuro" : "Ativar tema claro"
            );

            button.title = light
                ? "Ativar tema escuro"
                : "Ativar tema claro";
        }

        updateButton();

        button.addEventListener("click", () => {
            document.body.classList.toggle("light-theme");

            const light = document.body.classList.contains("light-theme");

            safeStorageSet("albert-theme", light ? "light" : "dark");

            updateButton();

            showToast(
                light
                    ? "Tema claro ativado."
                    : "Tema escuro ativado."
            );
        });
    }

    /* =====================================================
       MENU RESPONSIVO
       ===================================================== */

    function setupNavigation() {
    const toggle = $("#mobileMenuToggle");
    const nav = $("#mainNav");

    function closeMenu() {
        if (!nav || !toggle) return;

        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");

        const icon = $("i", toggle);
        if (icon) icon.className = "fas fa-bars";
    }

    if (toggle && nav) {
        toggle.addEventListener("click", () => {
            const opened = nav.classList.toggle("open");

            toggle.setAttribute("aria-expanded", String(opened));

            const icon = $("i", toggle);
            if (icon) {
                icon.className = opened ? "fas fa-times" : "fas fa-bars";
            }
        });

        $$("a", nav).forEach(link => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("click", event => {
            if (
                nav.classList.contains("open") &&
                !nav.contains(event.target) &&
                !toggle.contains(event.target)
            ) {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 850) closeMenu();
        });
    }

    const timelineStory = document.querySelector(".timeline-story");
    const timelineItems = $$(".timeline-story .timeline-item");
    const hoverDevice = window.matchMedia("(hover: hover) and (pointer: fine)");
    const mobileTimeline = window.matchMedia("(max-width: 760px)");
    const timelineDetailsPanel = timelineStory?.querySelector(".timeline-details-panel");

    function getTimelineCard(item) {
        const trigger = item.querySelector(".timeline-trigger");
        const cardId = trigger?.getAttribute("aria-controls");
        return cardId ? document.getElementById(cardId) : null;
    }

    function closeTimelineCards() {
        timelineItems.forEach((item) => {
            const trigger = item.querySelector(".timeline-trigger");
            const card = getTimelineCard(item);

            item.classList.remove("is-open");

            if (card) {
                card.classList.remove("is-open");

                if (!mobileTimeline.matches) {
                    card.hidden = true;
                } else {
                    card.hidden = false;
                }
            }

            if (trigger) {
                trigger.setAttribute("aria-expanded", "false");
            }
        });
    }

    function openTimelineCard(item) {
        if (mobileTimeline.matches) return;

        const trigger = item.querySelector(".timeline-trigger");
        const card = getTimelineCard(item);
        const marker = item.querySelector(".timeline-marker");

        if (!trigger || !card || !marker) return;

        closeTimelineCards();

        item.appendChild(card);
        card.hidden = false;
        trigger.setAttribute("aria-expanded", "true");

        requestAnimationFrame(() => {
            card.classList.add("is-open");
            item.classList.add("is-open");

            requestAnimationFrame(() => {
                const anchorRect = marker.getBoundingClientRect();
                const itemRect = item.getBoundingClientRect();
                const cardRect = card.getBoundingClientRect();

                const clearance = 16;
                const margin = 18;

                const aboveSpace = anchorRect.top - clearance - margin;
                const belowSpace = window.innerHeight - anchorRect.bottom - clearance - margin;

                let placeAbove = timelineItems.indexOf(item) % 2 === 0;

                if (placeAbove && cardRect.height > aboveSpace && belowSpace >= cardRect.height) {
                    placeAbove = false;
                } else if (!placeAbove && cardRect.height > belowSpace && aboveSpace >= cardRect.height) {
                    placeAbove = true;
                }

                const desiredTop = placeAbove
                    ? anchorRect.top - cardRect.height - clearance
                    : anchorRect.bottom + clearance;

                const maxTop = Math.max(margin, window.innerHeight - cardRect.height - margin);
                const visibleTop = Math.max(margin, Math.min(desiredTop, maxTop));

                card.classList.toggle("is-above", placeAbove);
                card.style.setProperty("top", `${visibleTop - itemRect.top}px`, "important");
                card.style.setProperty("bottom", "auto", "important");
            });
        });
    }
    function toggleTimelineCard(item) {
        if (mobileTimeline.matches) return;

        const trigger = item.querySelector(".timeline-trigger");

        if (!trigger) return;

        if (trigger.getAttribute("aria-expanded") === "true") {
            closeTimelineCards();
        } else {
            openTimelineCard(item);
        }
    }

    function setupResponsiveTimeline() {
        if (!timelineDetailsPanel) return;

        timelineItems.forEach((item) => {
            const trigger = item.querySelector(".timeline-trigger");
            const card = getTimelineCard(item);

            if (!card) return;

            card.classList.remove("is-open", "is-above");
            item.classList.remove("is-open");
            card.style.removeProperty("top");
            card.style.removeProperty("bottom");

            if (mobileTimeline.matches) {
                item.appendChild(card);
                card.hidden = false;
                trigger?.setAttribute("aria-expanded", "false");
            } else {
                timelineDetailsPanel.appendChild(card);
                card.hidden = true;
                trigger?.setAttribute("aria-expanded", "false");
            }
        });
    }

    setupResponsiveTimeline();
    mobileTimeline.addEventListener("change", setupResponsiveTimeline);

    timelineItems.forEach((item) => {
        const trigger = item.querySelector(".timeline-trigger");

        if (!trigger) return;

        item.addEventListener("pointerenter", () => {
            if (hoverDevice.matches) {
                openTimelineCard(item);
            }
        });

        trigger.addEventListener("click", () => {
            toggleTimelineCard(item);
        });
    });

    if (timelineStory) {
        timelineStory.addEventListener("pointerleave", () => {
            if (hoverDevice.matches) {
                closeTimelineCards();
            }
        });

        timelineStory.addEventListener("focusout", (event) => {
            if (!timelineStory.contains(event.relatedTarget)) {
                closeTimelineCards();
            }
        });
    }

    document.addEventListener("click", (event) => {
        if (!event.target.closest(".timeline-story")) {
            closeTimelineCards();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeTimelineCards();
        }
    });
}

function setupLanguage() {
    const button = $("#languageToggle");
    if (!button) return;

    const translations = {
        "Início": "Home",
        "Sobre": "About",
        "Áreas": "Areas",
        "Projetos": "Projects",
        "Inteligência Artificial": "Artificial Intelligence",
        "Trajetória": "Journey",
        "Laboratório": "Lab",
        "Contato": "Contact",
        "Pular para o conteúdo": "Skip to content",

        "Olá, eu sou": "Hello, I'm",
        "Albert": "Albert",
        "Albert Magalhães": "Albert Magalhães",
        "Albert.bot": "Albert.bot",
        "Conectando tecnologia, organização e inovação": "Connecting technology, organization and innovation",
        "TECNOLOGIA · ADMINISTRAÇÃO · INOVAÇÃO": "TECHNOLOGY · ADMINISTRATION · INNOVATION",
        "Aberto a oportunidades profissionais": "Open to professional opportunities",
        "Role para conhecer meu trabalho": "Scroll to explore my work",
        "Explorar projetos": "Explore projects",
        "Visualizar currículo": "View résumé",
        "Vamos construir algo juntos?": "Let's build something together?",
        "Ver detalhes": "View details",
        "Ver proposta": "View proposal",

        "QUEM SOU": "ABOUT ME",
        "Sobre mim": "About me",
        "Sou formado em Ciência da Computação e tenho interesse em construir uma carreira na área de tecnologia. Gosto de aprender, explorar ferramentas e transformar ideias em soluções digitais.": "I have a degree in Computer Science and am interested in building a career in technology. I enjoy learning, exploring tools and turning ideas into digital solutions.",
        "Profissional formado em Ciência da Computação, com interesse em desenvolvimento de software, suporte em TI, administração e soluções digitais. Estou ampliando meus conhecimentos em Inteligência Artificial e automação, desenvolvendo projetos e ferramentas que conectam tecnologia a problemas reais.": "Computer Science graduate interested in software development, IT support, administration and digital solutions. I am expanding my knowledge of Artificial Intelligence and automation by developing projects and tools that connect technology to real-world problems.",
        "Busco minha primeira oportunidade profissional efetiva, preferencialmente CLT, para contribuir com uma equipe, desenvolver minhas habilidades e transformar conhecimento em soluções úteis.": "I am seeking my first full-time professional opportunity, where I can contribute to a team, develop my skills and turn knowledge into useful solutions.",
        "Estou em busca da minha primeira oportunidade profissional efetiva, preferencialmente CLT, nas áreas de Tecnologia, Desenvolvimento, Suporte em TI, Sistemas, Administração e Inteligência Artificial.": "I am seeking my first full-time opportunity in Technology, Development, IT Support, Systems, Administration or Artificial Intelligence.",
        "Estou em busca da minha primeira oportunidade profissional efetiva, preferencialmente CLT, com disposição para aprender, colaborar e evoluir junto à equipe.": "I am looking for my first full-time professional opportunity, ready to learn, collaborate and grow with a team.",

        "Áreas": "Areas",
        "DIRECIONAMENTO PROFISSIONAL": "CAREER FOCUS",
        "Diferentes áreas em que posso aplicar meus conhecimentos e continuar evoluindo.": "Different areas where I can apply my knowledge and continue growing.",
        "💻 Desenvolvimento": "💻 Development",
        "🖥️ Suporte em TI": "🖥️ IT Support",
        "📊 Administração": "📊 Administration",
        "🤖 Inteligência Artificial": "🤖 Artificial Intelligence",
        "⚙️ Automação": "⚙️ Automation",
        "🔎 Resolução de problemas": "🔎 Problem-solving",
        "Desenvolvimento de Software": "Software Development",
        "Desenvolvimento web, programação, interfaces, lógica e construção de soluções digitais.": "Web development, programming, interfaces, logic and building digital solutions.",
        "Suporte e Infraestrutura de TI": "IT Support and Infrastructure",
        "Suporte técnico, Help Desk, Service Desk, atendimento a usuários e resolução de problemas.": "Technical support, Help Desk, Service Desk, user assistance and problem-solving.",
        "Administração e Processos": "Administration and Processes",
        "Organização de informações, rotinas administrativas, produtividade e melhoria de processos.": "Information organization, administrative routines, productivity and process improvement.",
        "🤖 IA Generativa": "🤖 Generative AI",
        "⚙️ Automação inteligente": "⚙️ Intelligent Automation",
        "💡 Projetos experimentais": "💡 Experimental Projects",

        "CONHECIMENTO": "KNOWLEDGE",
        "Conhecimentos e tecnologias": "Knowledge and technologies",
        "Tecnologias e áreas que fazem parte da minha formação e do meu desenvolvimento profissional.": "Technologies and areas that are part of my education and professional development.",
        "Estruturação de páginas e conteúdo web.": "Structuring web pages and content.",
        "Estilização, layouts e responsividade.": "Styling, layouts and responsive design.",
        "Lógica de programação e interatividade web.": "Programming logic and web interactivity.",
        "Visualização e análise de dados.": "Data visualization and analysis.",
        "Fundamentos de redes e estudos Cisco CCNA.": "Networking fundamentals and Cisco CCNA studies.",
        "Organização, armazenamento e consulta de informações.": "Organization, storage and retrieval of information.",
        "Testes de software, identificação de falhas, validação de funcionalidades e atenção aos detalhes.": "Software testing, bug identification, feature validation and attention to detail.",
        "HTML": "HTML",
        "CSS": "CSS",
        "JavaScript": "JavaScript",
        "Python": "Python",
        "Power BI": "Power BI",
        "Redes de Computadores": "Computer Networking",
        "Banco de Dados": "Databases",
        "Qualidade e Testes": "Quality Assurance and Testing",
        "Segurança da informação": "Information Security",

        "Projetos em destaque": "Featured projects",
        "Projetos de estudo, experiências práticas e novas soluções em desenvolvimento. Cada projeto representa uma oportunidade de aprender e aplicar tecnologia.": "Study projects, practical experiences and new solutions in development. Each project is an opportunity to learn and apply technology.",
        "Projeto": "Project",
        "Projeto empresarial": "Business project",
        "Ferramenta web": "Web tool",
        "Em desenvolvimento": "In development",
        "Recurso em desenvolvimento.": "Feature in development.",
        "Aplicações com IA": "AI applications",
        "Jogo da Forca": "Hangman Game",
        "Jogo 2D": "2D Game",
        "Sinuca 2D": "2D Pool",
        "Loja JS": "JavaScript Store",
        "Lemên Koffie": "Lemên Koffie",
        "Calculadora de IMC": "BMI Calculator",
        "Calculadora IMC": "BMI Calculator",
        "Central de PDF": "PDF Center",
        "Dashboard Administrativo": "Administrative Dashboard",
        "Simulação de loja virtual utilizando JavaScript e integração com APIs.": "Online store simulation using JavaScript and API integration.",
        "Projeto desenvolvido para praticar lógica de programação, condições e interação com o usuário.": "Project developed to practice programming logic, conditionals and user interaction.",
        "Jogo desenvolvido para praticar lógica de programação, condições e interação com o usuário.": "Game developed to practice programming logic, conditionals and user interaction.",
        "Projeto de estudo envolvendo lógica, movimento e simulação de física em um jogo 2D.": "Study project involving logic, movement and physics simulation in a 2D game.",
        "Projeto de estudo envolvendo conceitos de codificação e transformação de mensagens.": "Study project involving encoding concepts and message transformation.",
        "Projeto empresarial desenvolvido durante a formação técnica, envolvendo planejamento e organização.": "Business project developed during technical training, involving planning and organization.",
        "Aplicação para calcular o índice de massa corporal e apresentar o resultado ao usuário.": "Application that calculates body mass index and displays the result to the user.",
        "Ferramenta para organizar documentos, unir arquivos, separar páginas e facilitar tarefas com PDF.": "Tool for organizing documents, merging files, splitting pages and simplifying PDF tasks.",
        "Proposta de sistema para organizar informações, acompanhar indicadores e apoiar rotinas administrativas.": "System proposal to organize information, track indicators and support administrative routines.",
        "Área de desenvolvimento de uma ferramenta para organizar e manipular documentos PDF.": "Development of a tool for organizing and managing PDF documents.",

        "Aprender, experimentar e construir com IA": "Learn, experiment and build with AI",
        "APRENDIZADO E INOVAÇÃO": "LEARNING AND INNOVATION",
        "🤖 Aprendizado de IA": "🤖 AI Learning",
        "A Inteligência Artificial é outra frente importante do meu desenvolvimento. Estou aprofundando meus conhecimentos nessa área e quero construir projetos que explorem IA, automações inteligentes e ferramentas capazes de facilitar tarefas e melhorar processos.": "Artificial Intelligence is another important area of my development. I am deepening my knowledge in this field and want to build projects exploring AI, intelligent automation and tools that simplify tasks and improve processes.",
        "Estudos e experimentos com Inteligência Artificial para criar assistentes, ferramentas e soluções inteligentes.": "Studies and experiments with Artificial Intelligence to create assistants, tools and intelligent solutions.",
        "Tenho grande interesse em Inteligência Artificial e estou direcionando parte do meu desenvolvimento profissional para essa área. Quero compreender melhor as tecnologias, ferramentas e possibilidades de aplicação da IA.": "I have a strong interest in Artificial Intelligence and am directing part of my professional development toward this field. I want to better understand AI technologies, tools and applications.",
        "Meu objetivo é aprender na prática, desenvolver projetos e explorar como a Inteligência Artificial pode apoiar atividades administrativas, automatizar tarefas, organizar informações e criar experiências digitais mais úteis.": "My goal is to learn through practice, develop projects and explore how Artificial Intelligence can support administrative activities, automate tasks, organize information and create more useful digital experiences.",
        "Quero evoluir em temas como IA generativa, integração de ferramentas, assistentes inteligentes, automação de processos e desenvolvimento de aplicações que utilizem IA.": "I want to grow in areas such as generative AI, tool integration, intelligent assistants, process automation and AI-powered application development.",
        "Aprender a integrar recursos inteligentes em projetos e ferramentas digitais.": "Learn to integrate intelligent features into digital projects and tools.",
        "Explorar aplicações capazes de interpretar solicitações e auxiliar usuários.": "Explore applications that can interpret requests and assist users.",
        "Investigar maneiras de reduzir tarefas repetitivas e melhorar fluxos de trabalho.": "Explore ways to reduce repetitive tasks and improve workflows.",
        "Interesse em automatizar tarefas e simplificar processos.": "Interest in automating tasks and simplifying processes.",
        "Automação com IA": "AI-powered automation",
        "Assistentes inteligentes": "Intelligent assistants",

        "FORMAÇÃO E EXPERIÊNCIA": "EDUCATION AND EXPERIENCE",
        "Uma trajetória de evolução": "A journey of growth",
        "Uma história construída entre tecnologia, administração, aprendizado contínuo e experiências que ampliaram minha visão profissional.": "A journey built through technology, administration, continuous learning and experiences that broadened my professional perspective.",
        "MINHA JORNADA": "MY JOURNEY",
        "Da formação acadêmica à construção de soluções com tecnologia.": "From academic education to building technology solutions.",
        "FORMAÇÃO": "EDUCATION",
        "EXPERIÊNCIA": "EXPERIENCE",
        "FORMAÇÃO COMPLEMENTAR": "ADDITIONAL TRAINING",
        "APERFEIÇOAMENTO": "FURTHER DEVELOPMENT",
        "Ciência da Computação": "Computer Science",
        "Graduação concluída": "Degree completed",
        "UNIP · Graduação concluída": "UNIP · Degree completed",
        "Minha formação em Ciência da Computação foi o ponto de partida para desenvolver o raciocínio lógico, compreender sistemas e aprofundar meus conhecimentos sobre tecnologia e desenvolvimento.": "My Computer Science degree was the starting point for developing logical reasoning, understanding systems and deepening my knowledge of technology and software development.",
        "Menor Aprendiz · CBA": "Apprentice · CBA",
        "Área administrativa e logística": "Administration and logistics",
        "Uma experiência importante para desenvolver organização, responsabilidade e visão dos processos de uma empresa, com atuação relacionada às rotinas administrativas e ao setor de logística.": "An important experience in developing organization, responsibility and an understanding of business processes, working with administrative routines and logistics.",
        "Técnico em Administração": "Technical Qualification in Business Administration",
        "Formação técnica": "Technical qualification",
        "Ampliei meus conhecimentos sobre gestão, organização e processos administrativos. Essa formação complementa minha base tecnológica e contribui para uma visão mais ampla da resolução de problemas.": "I expanded my knowledge of management, organization and administrative processes. This qualification complements my technology background and provides a broader perspective on problem-solving.",
        "Formação complementar": "Additional training",
        "Power BI e redes de computadores": "Power BI and computer networking",
        "Dei continuidade ao aprendizado com estudos em Power BI e cursos Cisco CCNA V7: Introduction to Networks, Switching, Routing and Wireless Essentials e Enterprise Networking, Security and Automation.": "I continued learning through Power BI studies and Cisco CCNA V7 courses: Introduction to Networks, Switching, Routing and Wireless Essentials, and Enterprise Networking, Security and Automation.",
        "Explore as etapas usando as setas ou deslizando horizontalmente.": "Explore the milestones using the arrows or horizontal scrolling.",
        "Etapa anterior": "Previous milestone",
        "Próxima etapa": "Next milestone",

        "FERRAMENTAS E EXPERIMENTAÇÃO": "TOOLS AND EXPERIMENTATION",
        "Projetos na prática": "Interactive lab",
        "Ferramentas práticas para demonstrar conceitos de programação, lógica e tecnologia. Os recursos serão executados diretamente no navegador.": "Practical tools to demonstrate programming, logic and technology concepts. These features run directly in your browser.",
        "INTERAÇÃO E LÓGICA": "INTERACTION AND LOGIC",
        "Calculadora de IMC": "BMI Calculator",
        "Informe peso e altura para calcular seu Índice de Massa Corporal.": "Enter your weight and height to calculate your Body Mass Index.",
        "Peso em quilogramas": "Weight in kilograms",
        "Altura em metros": "Height in meters",
        "Calcular IMC": "Calculate BMI",
        "Ferramenta educativa. O resultado não substitui uma avaliação profissional de saúde.": "Educational tool. The result does not replace a professional health assessment.",
        "Conversor numérico": "Number converter",
        "Converta números entre diferentes sistemas de numeração.": "Convert numbers between different numbering systems.",
        "Número para converter": "Number to convert",
        "Base de origem": "Source base",
        "Converter para": "Convert to",
        "Decimal": "Decimal",
        "Binário": "Binary",
        "Octal": "Octal",
        "Hexadecimal": "Hexadecimal",
        "Converter número": "Convert number",
        "Gerador de senhas": "Password generator",
        "Gere uma senha aleatória com opções de tamanho e caracteres.": "Generate a random password with customizable length and character options.",
        "Tamanho da senha": "Password length",
        "Gerar senha": "Generate password",
        "Símbolos": "Symbols",
        "Letras maiúsculas": "Uppercase letters",
        "Criptografia de texto": "Text encryption",
        "Experimente codificar e decodificar mensagens com a Cifra de César.": "Try encoding and decoding messages with the Caesar cipher.",
        "Mensagem": "Message",
        "Deslocamento": "Shift",
        "Criptografar": "Encrypt",
        "Descriptografar": "Decrypt",
        "Demonstração didática. A Cifra de César não é adequada para proteger informações reais.": "Educational demonstration. The Caesar cipher is not suitable for protecting real information.",
        "FERRAMENTAS E APRENDIZADO": "TOOLS AND LEARNING",
        "Organizar documentos": "Organize documents",
        "Selecionar arquivos PDF": "Select PDF files",
        "Unir documentos": "Merge documents",
        "Separar páginas": "Split pages",
        "Processar PDF": "Process PDF",

        "Terminal interativo": "Interactive terminal",
        "Bem-vindo ao terminal interativo.": "Welcome to the interactive terminal.",
        "Este ambiente é uma demonstração de comandos.": "This environment is a command demonstration.",
        "Explore alguns comandos e conheça melhor as áreas e os projetos deste portfólio. Digite": "Explore commands and learn more about this portfolio. Type",
        "para começar.": "to get started.",
        "Digite": "Type",
        "Executar": "Run",
        "Operação": "Operation",
        "Código": "Code",
        "Números": "Numbers",
        "help": "help",
        "visitor@portfolio:~$": "visitor@portfolio:~$",
        "albert@portfolio: ~": "albert@portfolio: ~",

        "Olá! Sou o assistente virtual deste portfólio. Posso apresentar informações sobre projetos, conhecimentos, Inteligência Artificial, trajetória e contato.": "Hello! I am this portfolio's virtual assistant. I can provide information about projects, skills, Artificial Intelligence, career journey and contact.",
        "Assistente": "Assistant",
        "O que deseja fazer?": "What would you like to do?",
        "para conhecer as opções.": "to explore the options.",

        "OPORTUNIDADES E CONEXÕES": "OPPORTUNITIES AND CONNECTIONS",
        "Se você procura alguém com vontade de aprender, colaborar e desenvolver soluções, será um prazer conversar.": "If you are looking for someone eager to learn, collaborate and develop solutions, I would be glad to talk.",
        "Contato": "Contact",
        "© 2026 Albert Magalhães · Desenvolvido com dedicação": "© 2026 Albert Magalhães · Built with dedication",
        "Portfólio profissional | Administração, Tecnologia, Desenvolvimento e IA": "Professional Portfolio | Administration, Technology, Development and AI",
        "Mudar idioma": "Change language",
        "Versão em inglês": "English version",
        "Português": "Portuguese",
        "EN": "EN"
    ,
        "APRENDIZADO E INOVAÇÃO": "LEARNING AND INNOVATION",
        "Explorando tecnologias inteligentes, automação e novas possibilidades para resolver problemas reais.": "Exploring intelligent technologies, automation and new possibilities to solve real-world problems.",
        "TECNOLOGIA E INOVAÇÃO": "TECHNOLOGY AND INNOVATION",
        "Transformando conhecimento em possibilidades com IA.": "Turning knowledge into possibilities with AI.",
        "Tenho interesse em Inteligência Artificial e venho direcionando meus estudos para compreender suas aplicações, ferramentas e possibilidades de integração. Meu objetivo é desenvolver soluções que tornem tarefas mais simples, organizem informações e apoiem pessoas e organizações.": "I am interested in Artificial Intelligence and have been directing my studies toward understanding its applications, tools and integration possibilities. My goal is to develop solutions that simplify tasks, organize information and support people and organizations.",
        "Estudar aplicações capazes de interpretar solicitações, organizar informações e auxiliar usuários.": "Study applications capable of interpreting requests, organizing information and assisting users.",
        "Explorar maneiras de reduzir atividades repetitivas, conectar ferramentas e melhorar fluxos de trabalho.": "Explore ways to reduce repetitive activities, connect tools and improve workflows.",
        "Aprender a integrar recursos inteligentes em aplicações web, ferramentas digitais e projetos pessoais.": "Learn to integrate intelligent features into web applications, digital tools and personal projects.",
        "Interação e IA generativa": "Interaction and generative AI",
        "Produtividade e automação": "Productivity and automation",
        "Desenvolvimento e integração": "Development and integration",
        "Aprendizado em construção": "Learning in progress",
        "Esta área representa meus interesses e objetivos de desenvolvimento. Estou evoluindo por meio de estudos, experimentos e projetos práticos, sem apresentar como concluídas funcionalidades que ainda estão em desenvolvimento.": "This area represents my interests and development goals. I am progressing through studies, experiments and practical projects, without presenting features still in development as completed.",
        "APRENDIZADO E INOVAÇÃO": "LEARNING AND INNOVATION",
        "PRÁTICA E CONSTRUÇÃO": "PRACTICE AND BUILDING",
        "Projetos de estudo, experiências práticas e novas soluções em desenvolvimento. Cada projeto representa uma oportunidade de aprender e aplicar tecnologia.": "Study projects, practical experiences and new solutions in development. Each project is an opportunity to learn and apply technology.",
        "Aplicação para calcular o índice de massa corporal e apresentar o resultado ao usuário.": "Application that calculates body mass index and displays the result to the user.",
        "Projeto empresarial desenvolvido durante a formação técnica, envolvendo planejamento e organização.": "Business project developed during technical training, involving planning and organization.",
        "Projeto de estudo envolvendo conceitos de codificação e transformação de mensagens.": "Study project involving encoding concepts and message transformation.",
        "Projeto de estudo envolvendo lógica, movimento e simulação de física em um jogo 2D.": "Study project involving logic, movement and physics simulation in a 2D game.",
        "Projeto desenvolvido para praticar lógica de programação, condições e interação com o usuário.": "Project developed to practice programming logic, conditionals and user interaction.",
        "Projeto de estudo": "Study project",
        "Segurança da informação": "Information security",
        "Administração · Tecnologia": "Administration · Technology",
        "Organização de informações, rotinas administrativas, produtividade e melhoria de processos.": "Information organization, administrative routines, productivity and process improvement.",
        "Apoio a sistemas, implantação, configuração, testes e melhoria de ferramentas tecnológicas.": "Systems support, deployment, configuration, testing and improvement of technology tools.",
        "Aprendizado em IA, experimentação, automações inteligentes e desenvolvimento de projetos.": "AI learning, experimentation, intelligent automation and project development.",
        "Tecnologia faz sentido quando ajuda pessoas, organizações e negócios a resolver problemas.": "Technology makes sense when it helps people, organizations and businesses solve problems.",
        "Uma das áreas que quero desenvolver com profundidade na minha trajetória profissional.": "One of the areas I want to develop in depth throughout my professional journey.",
        "Onde quero atuar": "Where I want to work",
        "Desenvolvimento web, programação, interfaces, lógica e construção de soluções digitais.": "Web development, programming, interfaces, logic and building digital solutions.",
        "Apoio a sistemas, implantação, configuração, testes e melhoria de ferramentas tecnológicas.": "Systems support, deployment, configuration, testing and improvement of technology tools.",
        "Converta números entre diferentes sistemas de numeração.": "Convert numbers between different numbering systems.",
        "Organizar documentos": "Organize documents",
        "Processar PDF": "Process PDF",
        "Base de origem": "Source base",
        "Converter para": "Convert to",
        "Número para converter": "Number to convert",
        "Português (Brasil)": "Português (Brasil)",
        "English": "English",
        "Português / English": "Portuguese / English",
        "Mudar idioma": "Change language"
    };

    const originalTexts = new WeakMap();
    const originalAttributes = new WeakMap();

    function normalize(value) {
        return value.replace(/\s+/g, " ").trim();
    }

    function translateTextNodes(root, toEnglish) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const nodes = [];

        while (walker.nextNode()) {
            nodes.push(walker.currentNode);
        }

        nodes.forEach(node => {
            if (!originalTexts.has(node)) {
                originalTexts.set(node, node.nodeValue);
            }

            const original = originalTexts.get(node);
            const clean = normalize(original);

            if (!clean) return;

            if (toEnglish && translations[clean]) {
                const leading = original.match(/^\s*/)?.[0] || "";
                const trailing = original.match(/\s*$/)?.[0] || "";

                node.nodeValue = leading + translations[clean] + trailing;
            } else if (!toEnglish) {
                node.nodeValue = original;
            }
        });
    }

    function translateAttributes(root, toEnglish) {
        const attributes = ["placeholder", "title", "aria-label", "alt"];

        root.querySelectorAll("*").forEach(element => {
            attributes.forEach(attribute => {
                if (!element.hasAttribute(attribute)) return;

                if (!originalAttributes.has(element)) {
                    originalAttributes.set(element, {});
                }

                const stored = originalAttributes.get(element);

                if (!(attribute in stored)) {
                    stored[attribute] = element.getAttribute(attribute);
                }

                const original = stored[attribute];
                const clean = normalize(original);

                if (toEnglish && translations[clean]) {
                    element.setAttribute(attribute, translations[clean]);
                } else if (!toEnglish) {
                    element.setAttribute(attribute, original);
                }
            });
        });
    }

    function applyLanguage(language) {
        const english = language === "en";

        document.documentElement.lang = english ? "en" : "pt-BR";

        document.querySelectorAll("[data-pt][data-en]").forEach(element => {
            element.textContent = english
                ? element.dataset.en
                : element.dataset.pt;
        });

        translateTextNodes(document.body, english);
        translateAttributes(document.body, english);

        button.innerHTML = english ? "<span>PT</span>" : "<span>EN</span>";
        button.title = english ? "Português (Brasil)" : "English";
        button.setAttribute("aria-label", button.title);

        try {
            localStorage.setItem("portfolio-language", language);
        } catch (error) {
            console.warn("Não foi possível salvar o idioma.", error);
        }

        document.dispatchEvent(new CustomEvent("portfolio:languagechange", {
            detail: { language }
        }));
    }

    let currentLanguage = "pt";

    try {
        currentLanguage = localStorage.getItem("portfolio-language") || "pt";
    } catch (error) {
        currentLanguage = "pt";
    }

    applyLanguage(currentLanguage);
    /* Traduz conteúdo inserido dinamicamente */
    if (!document.documentElement.dataset.languageObserver) {
        document.documentElement.dataset.languageObserver = "active";

        const languageObserver = new MutationObserver(records => {
            records.forEach(record => {
                record.addedNodes.forEach(node => {
                    if (node.nodeType === Node.TEXT_NODE) {
                        const parent = node.parentElement;
                        if (parent) {
                            translateTextNodes(parent, currentLanguage === "en");
                        }
                    } else if (node.nodeType === Node.ELEMENT_NODE) {
                        const english = currentLanguage === "en";

                        if (node.matches("[data-pt][data-en]")) {
                            node.textContent = english ? node.dataset.en : node.dataset.pt;
                        }

                        node.querySelectorAll("[data-pt][data-en]").forEach(element => {
                            element.textContent = english ? element.dataset.en : element.dataset.pt;
                        });

                        translateTextNodes(node, english);
                        translateAttributes(node, english);
                    }
                });
            });
        });

        languageObserver.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    button.addEventListener("click", () => {
        currentLanguage = currentLanguage === "pt" ? "en" : "pt";
        applyLanguage(currentLanguage);
    /* Traduz conteúdo inserido dinamicamente */
    if (!document.documentElement.dataset.languageObserver) {
        document.documentElement.dataset.languageObserver = "active";

        const languageObserver = new MutationObserver(records => {
            records.forEach(record => {
                record.addedNodes.forEach(node => {
                    if (node.nodeType === Node.TEXT_NODE) {
                        const parent = node.parentElement;
                        if (parent) {
                            translateTextNodes(parent, currentLanguage === "en");
                        }
                    } else if (node.nodeType === Node.ELEMENT_NODE) {
                        const english = currentLanguage === "en";

                        if (node.matches("[data-pt][data-en]")) {
                            node.textContent = english ? node.dataset.en : node.dataset.pt;
                        }

                        node.querySelectorAll("[data-pt][data-en]").forEach(element => {
                            element.textContent = english ? element.dataset.en : element.dataset.pt;
                        });

                        translateTextNodes(node, english);
                        translateAttributes(node, english);
                    }
                });
            });
        });

        languageObserver.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
    });
}
    /* =====================================================
       PROGRESSO DE LEITURA E VOLTAR AO TOPO
       ===================================================== */

    function setupScrollEffects() {
        const progress = $("#readingProgress");
        const backToTop = $("#backToTop");

        let ticking = false;

        function updateScroll() {
            const scrollTop =
                window.scrollY ||
                document.documentElement.scrollTop;

            const scrollHeight =
                document.documentElement.scrollHeight -
                window.innerHeight;

            const percentage = scrollHeight > 0
                ? (scrollTop / scrollHeight) * 100
                : 0;

            if (progress) {
                progress.style.width = `${percentage}%`;
            }

            if (backToTop) {
                backToTop.classList.toggle(
                    "visible",
                    scrollTop > 450
                );
            }

            ticking = false;
        }

        window.addEventListener("scroll", () => {
            if (!ticking) {
                window.requestAnimationFrame(updateScroll);
                ticking = true;
            }
        }, { passive: true });

        updateScroll();

        if (backToTop) {
            backToTop.addEventListener("click", () => {
                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });
            });
        }
    }

    /* =====================================================
       ANIMAÇÕES DE ENTRADA
       ===================================================== */

    function setupReveal() {
        const elements = $$(".reveal");

        if (!elements.length) return;

        if (
            !("IntersectionObserver" in window) ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
            elements.forEach(element => {
                element.classList.add("active");
            });

            return;
        }

        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("active");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12
        });

        elements.forEach(element => observer.observe(element));
    }

    /* =====================================================
       MODAL DE PROJETOS
       ===================================================== */

    function setupProjectDialogs() {
        const dialog = $("#projectDialog");

        if (!dialog) return;

        const title = $("#dialogTitle");
        const type = $("#dialogType");
        const description = $("#dialogDescription");
        const actions = $("#dialogActions");
        const close = $("#closeProjectDialog");

        const projects = {
            imc: {
                title: "Calculadora de IMC",
                type: "Desenvolvimento Web · JavaScript",
                description:
                    "Aplicação desenvolvida para calcular o Índice de Massa Corporal (IMC). O projeto trabalha coleta e validação de dados, operações matemáticas e apresentação de resultados de forma simples e acessível."
            },

            forca: {
                title: "Jogo da Forca",
                type: "Lógica de Programação · JavaScript",
                description:
                    "Jogo interativo desenvolvido para praticar lógica de programação, estruturas condicionais, manipulação de textos e interação com o usuário. Uma aplicação prática de conceitos fundamentais de desenvolvimento."
            },

            lemen: {
                title: "Lemên Koffie",
                type: "Projeto Empresarial · Administração",
                description:
                    "Projeto empresarial desenvolvido durante a formação técnica, envolvendo planejamento, organização e estruturação de uma proposta de negócio."
            },

            loja: {
                title: "Loja JS",
                type: "Desenvolvimento Web · JavaScript · APIs",
                description:
                    "Simulação de uma loja virtual utilizando JavaScript e integração com APIs. O projeto explora a organização de produtos, recursos de comércio digital e experiência de navegação."
            },

            cripto: {
                title: "Criptografia",
                type: "Programação · Segurança da Informação",
                description:
                    "Projeto de estudo voltado aos conceitos de criptografia, codificação e transformação de mensagens, explorando a lógica por trás da proteção e representação de informações."
            },

            sinuca: {
                title: "Sinuca 2D",
                type: "Desenvolvimento de Jogos · Lógica",
                description:
                    "Projeto de estudo que explora lógica de programação, movimentação de objetos e conceitos de simulação de física em um ambiente de jogo bidimensional."
            },

            ai: {
                title: "Projetos com Inteligência Artificial",
                type: "Inteligência Artificial · Estudos e Experimentação",
                description:
                    "Iniciativas em desenvolvimento voltadas ao estudo e à experimentação com Inteligência Artificial, incluindo possibilidades de assistentes inteligentes, automação de tarefas e aplicações práticas."
            },

            pdf: {
                title: "Central de PDF",
                type: "Desenvolvimento Web · Produtividade",
                description:
                    "Ferramenta em desenvolvimento com a proposta de facilitar o trabalho com documentos PDF, reunindo recursos de organização, união de arquivos e separação de páginas."
            },

            dashboard: {
                title: "Dashboard Administrativo",
                type: "Tecnologia · Administração · Dados",
                description:
                    "Projeto em desenvolvimento com a proposta de organizar informações, acompanhar indicadores e apresentar dados de maneira visual, apoiando o acompanhamento de processos e a tomada de decisões."
            }
        };

        function closeDialog() {
            if (typeof dialog.close === "function" && dialog.open) {
                dialog.close();
            }
        }

        $$(".project-card[data-project]").forEach(card => {
            const key = card.dataset.project;

            card.addEventListener("click", event => {
                if (event.target.closest("a")) return;

                const project = projects[key];

                if (!project) return;

                if (title) title.textContent = project.title;
                if (type) type.textContent = project.type;
                if (description) description.textContent = project.description;

                if (actions) {
                    actions.replaceChildren();

                    if (key === "cripto") {
                        const button = document.createElement("button");
                        button.type = "button";
                        button.className = "btn btn-primary";
                        button.textContent = "Usar Cifra de César";

                        button.addEventListener("click", () => {
                            closeDialog();

                            const tool = $("#caesarText");
                            if (tool) {
                                tool.closest(".tool-card").scrollIntoView({
                                    behavior: "smooth",
                                    block: "center"
                                });
                                setTimeout(() => tool.focus(), 500);
                            }
                        });

                        actions.appendChild(button);
                    }

                    const projectLink = key === "cripto"
                        ? null
                        : $("a.project-link", card);

                    if (projectLink && projectLink.href) {
                        const link = document.createElement("a");

                        link.href = projectLink.href;
                        link.target = "_blank";
                        link.rel = "noopener noreferrer";
                        link.className = "btn btn-primary";
                        link.textContent = "Acessar projeto";

                        actions.appendChild(link);
                    }
                }

                if (typeof dialog.showModal === "function") {
                    dialog.showModal();
                }
            });
        });

        if (close) {
            close.addEventListener("click", closeDialog);
        }

        dialog.addEventListener("click", event => {
            if (event.target === dialog) {
                closeDialog();
            }
        });

        dialog.addEventListener("cancel", event => {
            event.preventDefault();
            closeDialog();
        });
    }

    /* =====================================================
       CALCULADORA DE IMC
       ===================================================== */

    function setupIMC() {
        const weight = $("#imcWeight");
        const height = $("#imcHeight");
        const button = $("#imcButton");
        const result = $("#imcResult");

        if (!weight || !height || !button || !result) return;

        button.addEventListener("click", () => {
            const kg = Number(weight.value);
            const cm = Number(height.value);

            if (
                !Number.isFinite(kg) ||
                !Number.isFinite(cm) ||
                kg <= 0 ||
                cm <= 0 ||
                kg > 500 ||
                cm > 300
            ) {
                result.textContent =
                    "Informe um peso e uma altura válidos.";
                return;
            }

            const meters = cm / 100;
            const imc = kg / (meters * meters);

            let classification = "";

            if (imc < 18.5) {
                classification = "Abaixo do peso";
            } else if (imc < 25) {
                classification = "Peso adequado";
            } else if (imc < 30) {
                classification = "Sobrepeso";
            } else if (imc < 35) {
                classification = "Obesidade grau I";
            } else if (imc < 40) {
                classification = "Obesidade grau II";
            } else {
                classification = "Obesidade grau III";
            }

            result.textContent =
                `IMC: ${imc.toFixed(2).replace(".", ",")} — ${classification}.`;

        });
    }

    /* =====================================================
       CONVERSOR DE BASES NUMÉRICAS
       ===================================================== */

    function setupBaseConverter() {
        const input = $("#baseInput");
        const from = $("#baseFrom");
        const to = $("#baseTo");
        const button = $("#baseButton");
        const result = $("#baseResult");

        if (!input || !from || !to || !button || !result) return;

        const bases = {
            decimal: 10,
            binario: 2,
            binary: 2,
            octal: 8,
            hexadecimal: 16,
            hex: 16
        };

        function getBase(value) {
            return bases[value.toLowerCase()] || Number(value);
        }

        button.addEventListener("click", () => {
            const raw = input.value.trim();
            const sourceBase = getBase(from.value);
            const targetBase = getBase(to.value);

            if (
                !raw ||
                ![2, 8, 10, 16].includes(sourceBase) ||
                ![2, 8, 10, 16].includes(targetBase)
            ) {
                result.textContent =
                    "Preencha os campos e selecione bases válidas.";
                return;
            }

            const negative = raw.startsWith("-");
            const numberText = negative ? raw.slice(1) : raw;

            if (!numberText) {
                result.textContent = "Digite um número válido.";
                return;
            }

            const validPatterns = {
                2: /^[01]+$/,
                8: /^[0-7]+$/,
                10: /^[0-9]+$/,
                16: /^[0-9a-f]+$/i
            };

            if (!validPatterns[sourceBase].test(numberText)) {
                result.textContent =
                    "O número contém caracteres inválidos para a base escolhida.";
                return;
            }

            try {
                let value = 0n;

                for (const character of numberText.toLowerCase()) {
                    const digit = parseInt(character, 16);

                    if (
                        !Number.isInteger(digit) ||
                        digit >= sourceBase
                    ) {
                        throw new Error("Dígito inválido.");
                    }

                    value =
                        value * BigInt(sourceBase) + BigInt(digit);
                }

                if (negative) {
                    value = -value;
                }

                const converted = value
                    .toString(targetBase)
                    .toUpperCase();

                result.textContent = `Resultado: ${converted}`;
            } catch {
                result.textContent =
                    "Não foi possível converter esse número.";
            }
        });
    }

    /* =====================================================
       GERADOR DE SENHAS
       ===================================================== */

    function setupPasswordGenerator() {
        const lengthInput = $("#passwordLength");
        const uppercase = $("#passwordUppercase");
        const numbers = $("#passwordNumbers");
        const symbols = $("#passwordSymbols");
        const button = $("#passwordButton");
        const copyButton = $("#copyPassword");
        const result = $("#passwordResult");

        if (
            !lengthInput ||
            !uppercase ||
            !numbers ||
            !symbols ||
            !button ||
            !result
        ) return;

        function generatePassword() {
            const length = Number(lengthInput.value);

            if (
                !Number.isInteger(length) ||
                length < 4 ||
                length > 128
            ) {
                result.textContent =
                    "Escolha um tamanho entre 4 e 128 caracteres.";
                return;
            }

            let characters = "abcdefghijklmnopqrstuvwxyz";

            if (uppercase.checked) {
                characters += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
            }

            if (numbers.checked) {
                characters += "0123456789";
            }

            if (symbols.checked) {
                characters += "!@#$%&*_-+=?";
            }

            if (!window.crypto || !window.crypto.getRandomValues) {
                result.textContent =
                    "Seu navegador não oferece geração segura de números aleatórios.";
                return;
            }

            const randomValues = new Uint32Array(length);

            window.crypto.getRandomValues(randomValues);

            let password = "";

            for (let i = 0; i < length; i++) {
                password += characters[
                    randomValues[i] % characters.length
                ];
            }

            result.textContent = password;
        }

        button.addEventListener("click", generatePassword);

        if (copyButton) {
            copyButton.addEventListener("click", async () => {
                const password = result.textContent.trim();

                if (
                    !password ||
                    password.includes("Escolha") ||
                    password.includes("navegador")
                ) {
                    showToast("Gere uma senha antes de copiar.");
                    return;
                }

                try {
                    await navigator.clipboard.writeText(password);
                    showToast("Senha copiada!");
                } catch {
                    showToast(
                        "Não foi possível acessar a área de transferência."
                    );
                }
            });
        }
    }

    /* =====================================================
       CIFRA DE CÉSAR
       ===================================================== */

    function setupCaesarCipher() {
        const text = $("#caesarText");
        const shift = $("#caesarShift");
        const mode = $("#caesarMode");
        const button = $("#caesarButton");
        const result = $("#caesarResult");

        if (!text || !shift || !mode || !button || !result) return;

        button.addEventListener("click", () => {
            const original = text.value;

            const displacement = Number(shift.value);

            if (!original.trim()) {
                result.textContent =
                    "Digite um texto para continuar.";
                return;
            }

            if (
                !Number.isInteger(displacement) ||
                displacement < 0 ||
                displacement > 25
            ) {
                result.textContent =
                    "Escolha um deslocamento entre 0 e 25.";
                return;
            }

            const direction = mode.value.toLowerCase().includes("dec")
                ? -1
                : 1;

            const amount = displacement * direction;

            const converted = [...original].map(character => {
                const code = character.charCodeAt(0);

                if (code >= 65 && code <= 90) {
                    return String.fromCharCode(
                        ((code - 65 + amount + 260) % 26) + 65
                    );
                }

                if (code >= 97 && code <= 122) {
                    return String.fromCharCode(
                        ((code - 97 + amount + 260) % 26) + 97
                    );
                }

                return character;
            }).join("");

            result.textContent = converted;
        });
    }

    /* =====================================================
       FERRAMENTA PDF — DEMONSTRAÇÃO
       ===================================================== */

    function setupPDF() {
        const files = $("#pdfFiles");
        const action = $("#pdfAction");
        const button = $("#pdfButton");
        const result = $("#pdfResult");

        if (!files || !button || !result) return;

        files.addEventListener("change", () => {
            const selected = [...files.files];

            if (!selected.length) {
                result.textContent = "Nenhum arquivo selecionado.";
                return;
            }

            const invalid = selected.filter(file =>
                file.type !== "application/pdf" &&
                !file.name.toLowerCase().endsWith(".pdf")
            );

            if (invalid.length) {
                result.textContent =
                    "Selecione somente arquivos PDF.";
                return;
            }

            result.textContent =
                `${selected.length} arquivo(s) PDF selecionado(s).`;
        });

        button.addEventListener("click", () => {
            const selected = [...files.files];

            if (!selected.length) {
                result.textContent =
                    "Selecione pelo menos um arquivo PDF.";
                return;
            }

            const invalid = selected.some(file =>
                file.type !== "application/pdf" &&
                !file.name.toLowerCase().endsWith(".pdf")
            );

            if (invalid) {
                result.textContent =
                    "Um ou mais arquivos não são PDFs válidos.";
                return;
            }

            const selectedAction = action
                ? action.options[action.selectedIndex]?.text
                : "Processamento";

            result.textContent =
                `${selected.length} PDF(s) selecionado(s). A função "${selectedAction}" está em desenvolvimento. Nenhum arquivo foi modificado.`;
        });
    }

    /* =====================================================
       TERMINAL INTERATIVO
       ===================================================== */

    function setupTerminal() {
        const form = $("#terminalForm");
        const input = $("#terminalInput");
        const output = $("#terminalOutput");

        if (!form || !input || !output) return;

        const commands = {
            help: () => [
                "COMANDOS DISPONÍVEIS:",
                "help      - Lista os comandos",
                "about     - Sobre o desenvolvedor",
                "skills    - Áreas de conhecimento",
                "projects  - Projetos do portfólio",
                "ai        - Estudos de Inteligência Artificial",
                "contact   - Informações de contato",
                "date      - Data atual",
                "clear     - Limpa o terminal"
            ],

            about: () => [
                "Sou formado em Ciência da Computação.",
                "Tenho interesse em desenvolvimento, suporte técnico,",
                "sistemas, administração e Inteligência Artificial.",
                "Busco minha primeira oportunidade profissional efetiva em tecnologia."
            ],

            skills: () => [
                "ÁREAS DE INTERESSE:",
                "- Desenvolvimento Web",
                "- HTML, CSS e JavaScript",
                "- Suporte técnico e Help Desk",
                "- Sistemas e tecnologia",
                "- Administração e processos",
                "- Dados e produtividade",
                "- Inteligência Artificial"
            ],

            projects: () => [
                "PROJETOS:",
                "- Calculadora de IMC",
                "- Jogo da Forca",
                "- Projeto Lemên",
                "- Loja virtual",
                "- Criptografia de texto",
                "- Projeto Sinuca",
                "- Ferramenta PDF (em desenvolvimento)",
                "- Dashboard (em desenvolvimento)",
                "- Estudos e projetos com IA"
            ],

            ai: () => [
                "INTELIGÊNCIA ARTIFICIAL:",
                "Área de desenvolvimento e aprendizado contínuo.",
                "Interesses:",
                "- Automação inteligente",
                "- Ferramentas com IA",
                "- Aplicações práticas",
                "- Produtividade e sistemas inteligentes",
                "Projetos em desenvolvimento."
            ],

            contact: () => [
                "CONTATO:",
                "E-mail: albert14maga@gmail.com",
                "LinkedIn: linkedin.com/in/albert-magalhaes",
                "GitHub: github.com/AlbertBinho"
            ],

            date: () => [
                `Data e horário local: ${new Date().toLocaleString("pt-BR")}`
            ]
        };

        addOutput(output, "Terminal Albert.dev iniciado.");
        addOutput(output, 'Digite "help" para consultar os comandos.');

        form.addEventListener("submit", event => {
            event.preventDefault();

            const command = input.value.trim().toLowerCase();

            if (!command) return;

            addOutput(output, `visitor@albert.dev:~$ ${command}`);

            if (command === "clear") {
                output.replaceChildren();
                input.value = "";
                return;
            }

            if (commands[command]) {
                commands[command]().forEach(line => {
                    addOutput(output, line);
                });
            } else {
                addOutput(
                    output,
                    `Comando não encontrado: ${command}. Digite help.`
                );
            }

            input.value = "";
            input.focus();
        });
    }

    /* =====================================================
       ASSISTENTE VIRTUAL DEMONSTRATIVO
       ===================================================== */

    function setupAssistant() {
        const launcher = $("#assistantLauncher");
        const panel = $("#assistantPanel");
        const close = $("#assistantClose");
        const form = $("#assistantForm");
        const input = $("#assistantInput");
        const messages = $("#assistantMessages");

        if (!launcher || !panel || !messages) return;

        function openAssistant() {
            panel.hidden = false;
            panel.classList.add("active");

            launcher.setAttribute("aria-expanded", "true");

            if (input) input.focus();
        }

        function closeAssistant() {
            panel.hidden = true;
            panel.classList.remove("active");

            launcher.setAttribute("aria-expanded", "false");
        }

        launcher.addEventListener("click", () => {
            if (panel.hidden) {
                openAssistant();
            } else {
                closeAssistant();
            }
        });

        if (close) {
            close.addEventListener("click", closeAssistant);
        }

        function addMessage(message, type) {
            const bubble = document.createElement("div");

            bubble.className = type === "user"
                ? "user-message"
                : "bot-message";

            bubble.textContent = message;

            messages.appendChild(bubble);
            messages.scrollTop = messages.scrollHeight;
        }

        function getAnswer(question) {
            const text = question.toLowerCase();

            if (
                text.includes("projeto") ||
                text.includes("portfólio")
            ) {
                return "O portfólio apresenta projetos de desenvolvimento web, lógica de programação, ferramentas de produtividade e estudos com Inteligência Artificial.";
            }

            if (
                text.includes("experiência") ||
                text.includes("trabalho")
            ) {
                return "O objetivo profissional é conquistar uma primeira oportunidade efetiva na área de tecnologia, aplicando conhecimentos acadêmicos e práticos.";
            }

            if (
                text.includes("formação") ||
                text.includes("faculdade") ||
                text.includes("curso")
            ) {
                return "A formação inclui graduação em Ciência da Computação e formação técnica em Administração, além de cursos complementares.";
            }

            if (
                text.includes("inteligência artificial") ||
                text.includes(" ia") ||
                text.includes("automação")
            ) {
                return "A Inteligência Artificial é uma área de desenvolvimento contínuo, com interesse em automações inteligentes e aplicações práticas.";
            }

            if (
                text.includes("contato") ||
                text.includes("email") ||
                text.includes("e-mail")
            ) {
                return "Você pode entrar em contato pelo e-mail albert14maga@gmail.com.";
            }

            if (
                text.includes("habilidade") ||
                text.includes("tecnologia")
            ) {
                return "As áreas de interesse incluem desenvolvimento web, suporte técnico, sistemas, administração, dados e Inteligência Artificial.";
            }

            return "Sou um assistente demonstrativo do portfólio. Posso apresentar informações sobre projetos, formação, áreas de interesse e contato. Minha integração com um serviço real de IA ainda está em desenvolvimento.";
        }

        if (form && input) {
            form.addEventListener("submit", event => {
                event.preventDefault();

                const question = input.value.trim();

                if (!question) return;

                addMessage(question, "user");

                input.value = "";

                setTimeout(() => {
                    addMessage(getAnswer(question), "bot");
                }, 350);
            });
        }
    }

    /* =====================================================
       PARTÍCULAS
       ===================================================== */

    function setupParticles() {
        const container = $("#particles-js");
        if (!container) return;

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const canvas = document.createElement("canvas");
        canvas.className = "technology-background";
        canvas.setAttribute("aria-hidden", "true");
        container.replaceChildren(canvas);

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let width = 0;
        let height = 0;
        let frame = 0;
        let animationId = null;
        let nodes = [];
        let pulses = [];
        let lastTime = 0;

        const symbols = [
            { label: "ARTIFICIAL INTELLIGENCE", icon: "brain" },
            { label: "PROGRAMMING", icon: "code" },
            { label: "CLOUD COMPUTING", icon: "cloud" },
            { label: "DATABASE", icon: "database" },
            { label: "NETWORK SYSTEM", icon: "network" },
            { label: "COMPUTER SCIENCE", icon: "computer" },
            { label: "AUTOMATION", icon: "chip" },
            { label: "CYBER TECHNOLOGY", icon: "shield" }
        ];

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;

            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            canvas.style.width = width + "px";
            canvas.style.height = height + "px";

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const count = width < 700 ? 5 : 9;

            nodes = symbols.slice(0, count).map((item, index) => ({
                ...item,
                x: width * (0.08 + Math.random() * 0.84),
                y: height * (0.08 + Math.random() * 0.84),
                vx: (Math.random() - 0.5) * 0.12,
                vy: (Math.random() - 0.5) * 0.12,
                phase: index * 1.7,
                size: width < 700 ? 0.72 : 1
            }));

            pulses = Array.from({ length: 14 }, (_, i) => ({
                from: i % nodes.length,
                to: (i + 1) % nodes.length,
                progress: Math.random(),
                speed: 0.0015 + Math.random() * 0.002
            }));
        }

        function line(x1, y1, x2, y2) {
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        }

        function drawIcon(type, x, y, size) {
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(size, size);
            ctx.strokeStyle = "rgba(105,167,255,.75)";
            ctx.lineWidth = 1.5;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            if (type === "computer") {
                ctx.strokeRect(-19, -14, 38, 25);
                line(-7, 17, 7, 17);
                line(0, 11, 0, 17);
                line(-13, 6, 13, 6);
            }

            if (type === "chip") {
                ctx.strokeRect(-12, -12, 24, 24);
                ctx.strokeRect(-6, -6, 12, 12);
                for (let i = -8; i <= 8; i += 8) {
                    line(i, -19, i, -12);
                    line(i, 12, i, 19);
                    line(-19, i, -12, i);
                    line(12, i, 19, i);
                }
            }

            if (type === "code") {
                line(-5, -14, -16, 0);
                line(-16, 0, -5, 14);
                line(5, -14, 16, 0);
                line(16, 0, 5, 14);
                line(3, -18, -3, 18);
            }

            if (type === "database") {
                ctx.beginPath();
                ctx.ellipse(0, -11, 15, 6, 0, 0, Math.PI * 2);
                ctx.stroke();
                line(-15, -11, -15, 13);
                line(15, -11, 15, 13);
                ctx.beginPath();
                ctx.ellipse(0, 13, 15, 6, 0, 0, Math.PI);
                ctx.stroke();
                ctx.beginPath();
                ctx.ellipse(0, 0, 15, 6, 0, 0, Math.PI);
                ctx.stroke();
            }

            if (type === "cloud") {
                ctx.beginPath();
                ctx.arc(-7, 2, 9, Math.PI * 0.7, Math.PI * 1.5);
                ctx.arc(2, -5, 12, Math.PI, Math.PI * 1.9);
                ctx.arc(12, 2, 8, Math.PI * 1.5, Math.PI * 0.5);
                line(12, 10, -7, 10);
                ctx.stroke();
                line(0, -2, 0, 7);
                line(-4, 3, 0, 7);
                line(4, 3, 0, 7);
            }

            if (type === "brain" || type === "network") {
                const points = [
                    [-12, -7], [0, -14], [12, -7],
                    [-14, 8], [0, 0], [14, 8], [0, 15]
                ];

                [[0,1],[1,2],[0,3],[0,4],[1,4],[2,4],[2,5],[3,4],[4,5],[3,6],[4,6],[5,6]]
                    .forEach(([a,b]) => line(
                        points[a][0], points[a][1],
                        points[b][0], points[b][1]
                    ));

                points.forEach(([px, py]) => {
                    ctx.beginPath();
                    ctx.arc(px, py, 2.5, 0, Math.PI * 2);
                    ctx.fillStyle = "#69a7ff";
                    ctx.fill();
                });
            }

            if (type === "shield") {
                ctx.beginPath();
                ctx.moveTo(0, -18);
                ctx.lineTo(15, -11);
                ctx.lineTo(13, 6);
                ctx.lineTo(0, 18);
                ctx.lineTo(-13, 6);
                ctx.lineTo(-15, -11);
                ctx.closePath();
                ctx.stroke();
                line(-7, 0, -1, 6);
                line(-1, 6, 8, -5);
            }

            ctx.restore();
        }

        function drawNode(node, time) {
            const bob = Math.sin(time * 0.0007 + node.phase) * 7;
            const x = node.x;
            const y = node.y + bob;
            const scale = node.size;

            ctx.save();
            ctx.translate(x, y);

            ctx.fillStyle = "rgba(8,19,34,.76)";
            ctx.strokeStyle = "rgba(105,167,255,.22)";
            ctx.lineWidth = 1;

            ctx.beginPath();
            ctx.roundRect(-65 * scale, -54 * scale, 130 * scale, 108 * scale, 12);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = "rgba(69,223,193,.28)";
            line(-50 * scale, 31 * scale, 50 * scale, 31 * scale);

            drawIcon(node.icon, 0, -8 * scale, scale);

            ctx.fillStyle = "rgba(174,199,230,.72)";
            ctx.font = "600 " + (width < 700 ? 7 : 8) + "px Arial";
            ctx.textAlign = "center";
            ctx.fillText(node.label, 0, 43 * scale);

            ctx.restore();
        }

        function draw(time) {
            ctx.clearRect(0, 0, width, height);

            const gridSize = 48;
            ctx.strokeStyle = "rgba(105,167,255,.035)";
            ctx.lineWidth = 1;

            for (let x = 0; x < width; x += gridSize) {
                line(x, 0, x, height);
            }

            for (let y = 0; y < height; y += gridSize) {
                line(0, y, width, y);
            }

            nodes.forEach(node => {
                node.x += node.vx;
                node.y += node.vy;

                if (node.x < 75 || node.x > width - 75) node.vx *= -1;
                if (node.y < 65 || node.y > height - 65) node.vy *= -1;
            });

            ctx.strokeStyle = "rgba(105,167,255,.16)";
            ctx.lineWidth = 1;

            nodes.forEach((node, i) => {
                nodes.slice(i + 1).forEach(other => {
                    const dx = other.x - node.x;
                    const dy = other.y - node.y;
                    const distance = Math.hypot(dx, dy);

                    if (distance < Math.min(width * 0.42, 430)) {
                        ctx.globalAlpha = 1 - distance / Math.min(width * 0.42, 430);
                        line(node.x, node.y, other.x, other.y);
                    }
                });
            });

            ctx.globalAlpha = 1;

            pulses.forEach(pulse => {
                const a = nodes[pulse.from];
                const b = nodes[pulse.to];
                if (!a || !b) return;

                pulse.progress += pulse.speed;
                if (pulse.progress > 1) pulse.progress = 0;

                const px = a.x + (b.x - a.x) * pulse.progress;
                const py = a.y + (b.y - a.y) * pulse.progress;

                ctx.beginPath();
                ctx.arc(px, py, 2, 0, Math.PI * 2);
                ctx.fillStyle = "#45dfc1";
                ctx.shadowBlur = 12;
                ctx.shadowColor = "#45dfc1";
                ctx.fill();
                ctx.shadowBlur = 0;
            });

            nodes.forEach(node => drawNode(node, time));

            ctx.fillStyle = "rgba(69,223,193,.35)";
            nodes.forEach(node => {
                ctx.beginPath();
                ctx.arc(node.x, node.y, 2, 0, Math.PI * 2);
                ctx.fill();
            });
        }

        function animate(time) {
            if (document.hidden) {
                animationId = null;
                return;
            }

            if (time - lastTime > 30) {
                draw(time);
                lastTime = time;
            }

            animationId = requestAnimationFrame(animate);
        }

        function start() {
            if (reducedMotion || animationId !== null || document.hidden) return;
            animationId = requestAnimationFrame(animate);
        }

        function stop() {
            if (animationId !== null) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        }

        resize();

        if (reducedMotion) {
            draw(0);
        } else {
            start();
            document.addEventListener("visibilitychange", () => {
                if (document.hidden) stop();
                else start();
            });
        }

        window.addEventListener("resize", () => {
            resize();
            if (reducedMotion) draw(0);
        });
    }
    /* =====================================================
       CURSOR PERSONALIZADO
       ===================================================== */

    function setupCursor() {
        const cursor = $(".cursor");

        if (!cursor) return;

        if (
            !window.matchMedia("(pointer: fine)").matches ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
            cursor.style.display = "none";
            return;
        }

        document.addEventListener("mousemove", event => {
            cursor.style.left = `${event.clientX}px`;
            cursor.style.top = `${event.clientY}px`;
        });

        $$("a, button").forEach(element => {
            element.addEventListener("mouseenter", () => {
                cursor.classList.add("active");
            });

            element.addEventListener("mouseleave", () => {
                cursor.classList.remove("active");
            });
        });
    }

    /* =====================================================
       INICIALIZAÇÃO
       ===================================================== */

    function initialize() {
        const setupFunctions = [
            setupTheme,
            setupNavigation,
            setupLanguage,
            setupScrollEffects,
            setupReveal,
            setupProjectDialogs,
            setupIMC,
            setupBaseConverter,
            setupPasswordGenerator,
            setupCaesarCipher,
            setupPDF,
            setupTerminal,
            setupAssistant,
            setupParticles,
            setupCursor
        ];

        setupFunctions.forEach(setup => {
            try {
                setup();
            } catch (error) {
                console.error(
                    `Erro ao inicializar ${setup.name}:`,
                    error
                );
            }
        });

        document.body.classList.add("js-ready");

        console.info("Albert.dev inicializado com sucesso.");
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize);
    } else {
        initialize();
    }


/* Tradução de conteúdo dinâmico do portfólio */
document.addEventListener("portfolio:languagechange", event => {
    const language = event.detail.language;
    document.documentElement.dataset.portfolioLanguage = language;
});
})();








/* ===== TYPEWRITER HERO ===== */
(() => {
    const elements = [
        ...Array.from(document.querySelectorAll(".hero-kicker"))
            .filter(el => el.textContent.trim() === "Olá, eu sou"),
        document.querySelector("#nome"),
        document.querySelector("#cargo"),
        ...document.querySelectorAll(".hero-description")
    ].filter(Boolean);

    if (!elements.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

    async function typeElement(element) {
        const fullText = element.textContent.replace(/\s+/g, " ").trim();

        element.setAttribute("aria-label", fullText);
        element.textContent = "";
        element.classList.add("is-typing");

        for (const character of fullText) {
            element.textContent += character;
            await wait(65);
        }

        element.classList.remove("is-typing");
        await wait(350);
    }

    async function startTyping() {
        await wait(500);

        for (const element of elements) {
            await typeElement(element);
        }
    }

    startTyping();
})();

// ===== CENTRAL DE TECNOLOGIA: FUNCIONALIDADES =====
(() => {
    "use strict";

    function setupTechHelpdesk() {
        const form = document.getElementById("ticketForm");
        const titleInput = document.getElementById("ticketTitle");
        const priorityInput = document.getElementById("ticketPriority");
        const descriptionInput = document.getElementById("ticketDescription");
        const list = document.getElementById("ticketList");

        const total = document.getElementById("ticketTotal");
        const open = document.getElementById("ticketOpen");
        const resolved = document.getElementById("ticketResolved");

        if (!form || !list) return;

        const storageKey = "albertTechTickets";

        function loadTickets() {
            try {
                const saved = JSON.parse(localStorage.getItem(storageKey));
                return Array.isArray(saved) ? saved : [];
            } catch {
                return [];
            }
        }

        let tickets = loadTickets();

        function saveTickets() {
            try {
                localStorage.setItem(storageKey, JSON.stringify(tickets));
            } catch {
                console.warn("Não foi possível salvar os chamados no navegador.");
            }
        }

        function updateStats() {
            total.textContent = tickets.length;
            open.textContent = tickets.filter(ticket => !ticket.resolved).length;
            resolved.textContent = tickets.filter(ticket => ticket.resolved).length;
        }

        function renderTickets() {
            list.replaceChildren();

            if (!tickets.length) {
                const empty = document.createElement("p");
                empty.textContent = "Nenhum chamado registrado nesta demonstração.";
                list.appendChild(empty);
                updateStats();
                return;
            }

            tickets.slice().reverse().forEach(ticket => {
                const card = document.createElement("article");
                card.className = "ticket-item";

                const heading = document.createElement("strong");
                heading.textContent = ticket.title;

                const details = document.createElement("p");
                details.textContent = ticket.description;

                const metadata = document.createElement("p");
                metadata.textContent =
                    `Prioridade: ${ticket.priority} · ${ticket.date} · ` +
                    (ticket.resolved ? "Resolvido" : "Aberto");

                const button = document.createElement("button");
                button.type = "button";
                button.className = "btn btn-ghost";
                button.textContent = ticket.resolved
                    ? "Reabrir chamado"
                    : "Marcar como resolvido";

                button.addEventListener("click", () => {
                    ticket.resolved = !ticket.resolved;
                    saveTickets();
                    renderTickets();
                });

                card.append(heading, details, metadata, button);
                list.appendChild(card);
            });

            updateStats();
        }

        form.addEventListener("submit", event => {
            event.preventDefault();

            const title = titleInput.value.trim();
            const description = descriptionInput.value.trim();

            if (!title || !description) return;

            tickets.push({
                id: Date.now(),
                title,
                description,
                priority: priorityInput.value,
                date: new Date().toLocaleString("pt-BR"),
                resolved: false
            });

            saveTickets();
            renderTickets();
            form.reset();
            titleInput.focus();
        });

        renderTickets();
    }

    function setupTechAI() {
        const form = document.getElementById("aiDemoForm");
        const input = document.getElementById("aiQuestion");
        const conversation = document.getElementById("aiConversation");

        if (!form || !input || !conversation) return;

        const knowledge = [
            {
                keywords: ["html", "estrutura", "site"],
                answer: "HTML é a linguagem de marcação utilizada para estruturar páginas web. Ela organiza títulos, textos, imagens, formulários e outros elementos."
            },
            {
                keywords: ["css", "estilo", "design"],
                answer: "CSS controla a apresentação visual de páginas web, incluindo cores, espaçamentos, responsividade, animações e layouts."
            },
            {
                keywords: ["javascript", "js", "programação"],
                answer: "JavaScript adiciona comportamento e interatividade às páginas. Pode manipular elementos HTML, validar formulários e consumir APIs."
            },
            {
                keywords: ["python"],
                answer: "Python é uma linguagem versátil utilizada em automação, desenvolvimento web, análise de dados, inteligência artificial e scripts."
            },
            {
                keywords: ["sql", "banco", "dados"],
                answer: "SQL permite consultar, inserir, atualizar e excluir informações em bancos de dados relacionais."
            },
            {
                keywords: ["internet", "rede", "conexão", "wifi"],
                answer: "Em problemas de conexão, verifique primeiro o estado da rede, a conexão física ou Wi-Fi, o endereço IP e a comunicação com o gateway."
            },
            {
                keywords: ["computador", "lento", "desempenho"],
                answer: "Uma análise inicial pode incluir consumo de CPU e memória, espaço em disco, programas em segundo plano e atualizações pendentes."
            },
            {
                keywords: ["suporte", "help desk", "chamado"],
                answer: "Um processo de Help Desk envolve registrar o problema, classificar sua prioridade, investigar a causa, aplicar uma solução e documentar o atendimento."
            },
            {
                keywords: ["ia", "inteligência artificial"],
                answer: "Inteligência Artificial é uma área da computação dedicada ao desenvolvimento de sistemas capazes de executar tarefas que normalmente exigem habilidades cognitivas."
            }
        ];

        function addMessage(author, message, className) {
            const item = document.createElement("p");
            item.className = className;
            const strong = document.createElement("strong");
            strong.textContent = author + ": ";
            item.append(strong, document.createTextNode(message));
            conversation.appendChild(item);
            conversation.scrollTop = conversation.scrollHeight;
        }

        form.addEventListener("submit", event => {
            event.preventDefault();

            const question = input.value.trim();
            if (!question) return;

            addMessage("Você", question, "ticket-item");

            const normalized = question
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLowerCase();

            const match = knowledge.find(topic =>
                topic.keywords.some(keyword => normalized.includes(keyword))
            );

            const answer = match
                ? match.answer
                : "Ainda não tenho uma resposta cadastrada para esse assunto nesta demonstração. Experimente perguntar sobre HTML, CSS, JavaScript, Python, SQL, redes ou suporte técnico.";

            addMessage("Assistente", answer, "ticket-item");

            input.value = "";
            input.focus();
        });
    }

    function setupTechMonitor() {
        const cpuElement = document.getElementById("monitorCpu");
        const memoryElement = document.getElementById("monitorMemory");
        const uptimeElement = document.getElementById("monitorUptime");
        const canvas = document.getElementById("monitorChart");
        const status = document.getElementById("monitorStatus");
        const refresh = document.getElementById("refreshMonitor");

        if (!cpuElement || !memoryElement || !canvas || !status || !refresh) return;

        const context = canvas.getContext("2d");
        if (!context) return;

        let history = Array.from({ length: 18 }, () => 20 + Math.random() * 65);

        function drawChart() {
            const rect = canvas.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            const ratio = window.devicePixelRatio || 1;

            canvas.width = Math.round(rect.width * ratio);
            canvas.height = Math.round(rect.height * ratio);

            context.setTransform(ratio, 0, 0, ratio, 0, 0);

            const width = rect.width;
            const height = rect.height;

            context.clearRect(0, 0, width, height);

            context.strokeStyle = "rgba(130,175,210,.15)";
            context.lineWidth = 1;

            for (let i = 1; i < 5; i++) {
                const y = (height / 5) * i;
                context.beginPath();
                context.moveTo(0, y);
                context.lineTo(width, y);
                context.stroke();
            }

            const points = history.map((value, index) => ({
                x: (width / (history.length - 1)) * index,
                y: height - (value / 100) * (height - 15) - 7
            }));

            context.beginPath();
            points.forEach((point, index) => {
                if (index === 0) {
                    context.moveTo(point.x, point.y);
                } else {
                    context.lineTo(point.x, point.y);
                }
            });

            context.lineWidth = 2.5;
            context.strokeStyle = "#54e6e6";
            context.stroke();

            const gradient = context.createLinearGradient(0, 0, 0, height);
            gradient.addColorStop(0, "rgba(84,230,230,.25)");
            gradient.addColorStop(1, "rgba(84,230,230,0)");

            context.lineTo(width, height);
            context.lineTo(0, height);
            context.closePath();
            context.fillStyle = gradient;
            context.fill();
        }

        function refreshMonitor() {
            const cpu = Math.round(15 + Math.random() * 70);
            const memory = Math.round(30 + Math.random() * 60);

            cpuElement.textContent = `${cpu}%`;
            memoryElement.textContent = `${memory}%`;

            if (uptimeElement) {
                uptimeElement.textContent = "99,9%";
            }

            history.push(cpu);
            history.shift();

            drawChart();

            const now = new Date().toLocaleTimeString("pt-BR");

            status.textContent =
                `Última atualização: ${now} · Dados simulados para demonstração.`;
        }

        refresh.addEventListener("click", refreshMonitor);

        if ("ResizeObserver" in window) {
            const observer = new ResizeObserver(drawChart);
            observer.observe(canvas.parentElement);
        } else {
            window.addEventListener("resize", drawChart);
        }

        refreshMonitor();
    }

    function initializeTechCenter() {
        setupTechHelpdesk();
        setupTechAI();
        setupTechMonitor();
        console.info("Central de Tecnologia inicializada.");
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initializeTechCenter);
    } else {
        initializeTechCenter();
    }
})();
