(function () {
  function initBpgSite() {
    const PHONE = "5554992810532";
    const COMPANY_EMAIL = "bpgplantech@gmail.com";
    const BOOKING_ENDPOINT = "https://script.google.com/macros/s/AKfycbyvkJP9JZBJyOl9n1GhKI_dtKT1OEk5g8UO0CXWPrb-TaPv7HecDzdnRYizzN7D6G8K2w/exec";
    const TIME_SLOTS = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];
    const LANG_HTML = { pt: "pt-BR", en: "en", es: "es" };

    let currentLang = "pt";
    let lastStatus = null;
    let lastAvailability = null;
    let availRequestId = 0;

    const translations = {
      pt: {
        meta_title: "BPGPlanTech — Tecnologia, Audiovisual e Gestão de Manutenção",
        meta_desc: "Projetos de TI, sistemas audiovisuais profissionais e gestão estratégica de manutenção com relatórios claros. Gramado e Canela - RS.",
        nav_solutions: "Soluções",
        nav_about: "Sobre",
        nav_booking: "Agendamento",
        nav_contact: "Contato",
        nav_whatsapp: "Falar no WhatsApp",
        wa_msg_nav: "Olá! Gostaria de solicitar um orçamento com a BPGPlanTech.",
        wa_msg_contact: "Olá! Vim pelo site da BPGPlanTech e gostaria de conversar.",
        wa_msg_float: "Olá! Gostaria de mais informações sobre a BPGPlanTech.",
        hero_badge: "Tecnologia • Audiovisual • Gestão de Manutenção",
        hero_title: "Planejamento técnico e <span>tecnologia</span> para operações de alta performance.",
        hero_desc: "Integramos projetos de TI, sistemas audiovisuais profissionais e gestão estratégica de manutenção com relatórios claros para dar previsibilidade e controle ao seu negócio.",
        hero_cta_primary: "Agendar Reunião",
        hero_cta_secondary: "Conhecer Soluções",
        hero_cta_reports: "Conheça soluções de relatório",
        services_title: "Nossos Pilares de Atuação",
        services_subtitle: "Soluções sob medida que unem visão técnica de campo, organização de processos e foco em resultado.",
        p1_title: "Projetos de Tecnologia (TI)",
        p1_desc: "Estruturação e consultoria tecnológica para garantir estabilidade, segurança e continuidade na operação da sua empresa.",
        p1_li1: "Infraestrutura de redes e servidores",
        p1_li2: "Consultoria e suporte técnico especializado",
        p1_li3: "Otimização de sistemas e PDVs",
        p1_li4: "Padronização de ativos de TI",
        p2_title: "Audiovisual (Projeção & Som)",
        p2_desc: "Implantação e configuração de ambientes imersivos com áudio, vídeo e automação de alto padrão.",
        p2_li1: "Sistemas de projeção e telões",
        p2_li2: "Sonorização ambiente e profissional",
        p2_li3: "Automação de cenários e controle",
        p2_li4: "Manutenção preventiva de equipamentos AV",
        p3_title: "Gestão de Manutenção",
        p3_desc: "Transforme a manutenção corretiva em controle total com fluxos organizados no Trello e indicadores gerenciais.",
        p3_li1: "Implantação de quadros e rotinas no Trello",
        p3_li2: "Relatórios mensais com KPIs claros",
        p3_li3: "Controle de preventivas e ordens de serviço",
        p3_li4: "Gestão de escalas e padronização técnica",
        p3_cta_reports: "Conheça soluções de relatório",
        about_title: "Da estratégia ao campo: execução sem ruído.",
        about_p1: "A <strong>BPGPlanTech</strong> nasceu com o propósito de eliminar o improviso na gestão técnica das empresas. Combinamos experiência prática em operações complexas com ferramentas modernas de planejamento e dados.",
        about_p2: "Atendemos empresas que precisam de parceiros confiáveis para projetar, implementar e manter sua infraestrutura rodando sem paradas inesperadas.",
        stat1_title: "3 Pilares",
        stat1_desc: "TI, Audiovisual e Manutenção integrados",
        stat2_title: "Dados Reais",
        stat2_desc: "Relatórios e KPIs para tomada de decisão",
        stat3_title: "Serra Gaúcha",
        stat3_desc: "Atendimento presencial e consultoria remota",
        stat4_title: "Sob Medida",
        stat4_desc: "Projetos escaláveis para o porte da sua operação",
        book_badge: "Agendamento Online",
        book_title: "Agende uma conversa técnica",
        book_subtitle: "Escolha a data, o horário e o assunto. O pedido segue direto para o e-mail Google da BPGPlanTech e entra na nossa agenda.",
        book_label_name: "Nome completo *",
        book_ph_name: "Seu nome",
        book_label_company: "Empresa",
        book_ph_company: "Nome da empresa (opcional)",
        book_label_email: "Seu e-mail *",
        book_ph_email: "voce@empresa.com",
        book_label_phone: "WhatsApp / Telefone *",
        book_ph_phone: "+55 (54) 9 9999-9999",
        book_label_service: "Assunto / Pilar *",
        book_opt_ti: "Projetos de Tecnologia (TI)",
        book_opt_av: "Audiovisual (Projeção e Som)",
        book_opt_maint: "Gestão de Manutenção (Trello / KPIs)",
        book_opt_other: "Outro assunto",
        book_label_date: "Data desejada *",
        book_label_time: "Horário (Brasília / GMT-3) *",
        book_opt_time_default: "Selecione um horário",
        book_opt_time_loading: "Consultando agenda...",
        book_opt_time_full: "Sem horários disponíveis nesta data",
        book_slot_busy: "Ocupado",
        book_slot_past: "Encerrado",
        book_slots_loading: "Verificando horários disponíveis...",
        book_slots_available_one: "1 horário disponível para esta data.",
        book_slots_available_many: "{n} horários disponíveis para esta data.",
        book_slots_none: "Todos os horários desta data estão ocupados ou encerrados. Escolha outra data.",
        book_slots_error: "Não foi possível consultar a agenda agora, mas a disponibilidade será checada ao enviar.",
        book_label_notes: "Resumo da necessidade",
        book_ph_notes: "Descreva brevemente o projeto, local ou dúvida...",
        book_note: "Você receberá confirmação no e-mail informado. O atendimento padrão dura 1 hora (online ou presencial em Gramado/Canela).",
        book_submit: "Solicitar Agendamento",
        book_sending: "Enviando...",
        book_msg_success: "Agendamento registrado! Enviamos uma confirmação e o convite da Google Agenda para o seu e-mail.",
        book_msg_conflict: "Esse horário já está ocupado na nossa agenda. Escolha outra data ou horário, por favor.",
        book_msg_past: "Escolha uma data e um horário futuros para realizar o agendamento.",
        book_msg_validation: "Preencha corretamente nome, e-mail válido, telefone, data e um horário disponível.",
        book_msg_error: "Não foi possível concluir o envio automático agora. Você pode enviar os dados preenchidos por e-mail ou WhatsApp abaixo:",
        book_msg_unconfigured: "A integração automática do agendamento ainda está em configuração. Por enquanto, envie seu pedido com os dados já preenchidos por e-mail ou WhatsApp:",
        book_email_warn_prefix: "Obs. e-mail: ",
        book_reason_cache_lock: "(Bloqueio temporário de 30s após envio anterior)",
        book_reason_calendar_conflict: "(Conflito com evento existente na agenda)",
        book_detail_label: "Detalhe",
        book_error_label: "Erro",
        book_btn_mailto: "Enviar por E-mail",
        book_btn_whatsapp: "Enviar pelo WhatsApp",
        book_mail_subject: "Agendamento BPGPlanTech",
        contact_title: "Pronto para elevar o nível da sua operação?",
        contact_desc: "Envie uma mensagem direta e vamos desenhar a melhor solução de tecnologia, audiovisual ou gestão de manutenção para a sua empresa.",
        contact_cta: "Chamar no WhatsApp Agora",
        contact_location: "📍 Gramado e Canela - RS",
        footer_copy: "© 2026 BPGPlanTech — Planejamento, Tecnologia, Audiovisual e Gestão de Manutenção. Todos os direitos reservados.",
        float_whats: "WhatsApp"
      },
      en: {
        meta_title: "BPGPlanTech — Technology, Audiovisual & Maintenance Management",
        meta_desc: "IT projects, professional audiovisual systems, and strategic maintenance management with clear reporting. Gramado & Canela - RS, Brazil.",
        nav_solutions: "Solutions",
        nav_about: "About",
        nav_booking: "Scheduling",
        nav_contact: "Contact",
        nav_whatsapp: "Chat on WhatsApp",
        wa_msg_nav: "Hello! I would like to request a quote from BPGPlanTech.",
        wa_msg_contact: "Hello! I visited the BPGPlanTech website and would like to talk.",
        wa_msg_float: "Hello! I would like more information about BPGPlanTech.",
        hero_badge: "Technology • Audiovisual • Maintenance Management",
        hero_title: "Technical planning and <span>technology</span> for high-performance operations.",
        hero_desc: "We integrate IT projects, professional audiovisual systems, and strategic maintenance management with clear reports to bring predictability and control to your business.",
        hero_cta_primary: "Schedule a Meeting",
        hero_cta_secondary: "Explore Solutions",
        hero_cta_reports: "Explore reporting solutions",
        services_title: "Our Core Pillars",
        services_subtitle: "Tailored solutions combining hands-on field expertise, structured processes, and a results-driven approach.",
        p1_title: "Technology Projects (IT)",
        p1_desc: "Technological structuring and consulting to ensure stability, security, and continuity for your company's operations.",
        p1_li1: "Network and server infrastructure",
        p1_li2: "Specialized technical consulting and support",
        p1_li3: "Systems and POS optimization",
        p1_li4: "IT asset standardization",
        p2_title: "Audiovisual (Projection & Sound)",
        p2_desc: "Deployment and configuration of immersive environments featuring high-standard audio, video, and automation.",
        p2_li1: "Projection systems and large screens",
        p2_li2: "Ambient and professional sound systems",
        p2_li3: "Scene automation and control",
        p2_li4: "Preventive maintenance for AV equipment",
        p3_title: "Maintenance Management",
        p3_desc: "Turn reactive maintenance into full control with organized Trello workflows and management indicators.",
        p3_li1: "Trello board and routine implementation",
        p3_li2: "Monthly reports with clear KPIs",
        p3_li3: "Preventive scheduling and work orders",
        p3_li4: "Shift scheduling and technical standardization",
        p3_cta_reports: "Explore reporting solutions",
        about_title: "From strategy to the field: seamless execution.",
        about_p1: "<strong>BPGPlanTech</strong> was created to reduce improvisation in technical operations management. We combine hands-on experience in complex environments with modern planning and data tools.",
        about_p2: "We support businesses seeking reliable partners to design, implement, and keep their infrastructure running without unexpected downtime.",
        stat1_title: "3 Pillars",
        stat1_desc: "Integrated IT, Audiovisual, and Maintenance",
        stat2_title: "Real Data",
        stat2_desc: "Reports and KPIs for decision-making",
        stat3_title: "Serra Gaúcha",
        stat3_desc: "On-site service and remote consulting",
        stat4_title: "Tailored",
        stat4_desc: "Scalable projects sized for your operation",
        book_badge: "Online Scheduling",
        book_title: "Book a technical call",
        book_subtitle: "Choose a date, time, and topic. Your request goes straight to BPGPlanTech's Google email and calendar.",
        book_label_name: "Full name *",
        book_ph_name: "Your name",
        book_label_company: "Company",
        book_ph_company: "Company name (optional)",
        book_label_email: "Your email *",
        book_ph_email: "you@company.com",
        book_label_phone: "WhatsApp / Phone *",
        book_ph_phone: "+55 (54) 9 9999-9999",
        book_label_service: "Topic / Pillar *",
        book_opt_ti: "Technology Projects (IT)",
        book_opt_av: "Audiovisual (Projection & Sound)",
        book_opt_maint: "Maintenance Management (Trello / KPIs)",
        book_opt_other: "Other topic",
        book_label_date: "Preferred date *",
        book_label_time: "Time (Brasília / GMT-3) *",
        book_opt_time_default: "Select a time",
        book_opt_time_loading: "Checking calendar...",
        book_opt_time_full: "No available times on this date",
        book_slot_busy: "Booked",
        book_slot_past: "Past",
        book_slots_loading: "Checking available times...",
        book_slots_available_one: "1 time slot available for this date.",
        book_slots_available_many: "{n} time slots available for this date.",
        book_slots_none: "All time slots for this date are booked or past. Please choose another date.",
        book_slots_error: "Could not check the calendar right now, but availability will be verified on submit.",
        book_label_notes: "Brief summary",
        book_ph_notes: "Briefly describe your project, location, or question...",
        book_note: "You will receive confirmation at the email address provided. Standard sessions last 1 hour (online or on-site in Gramado/Canela).",
        book_submit: "Request Booking",
        book_sending: "Sending...",
        book_msg_success: "Booking registered! We sent a confirmation and Google Calendar invite to your email.",
        book_msg_conflict: "That time slot is already booked on our calendar. Please pick another date or time.",
        book_msg_past: "Please choose a future date and time.",
        book_msg_validation: "Please fill in your name, valid email, phone, date, and an available time slot.",
        book_msg_error: "We could not complete the automatic submission right now. Send your details by email or WhatsApp below:",
        book_msg_unconfigured: "Automatic booking integration is still being configured. For now, send your pre-filled request by email or WhatsApp:",
        book_email_warn_prefix: "Email note: ",
        book_reason_cache_lock: "(Temporary 30s lock after previous submission)",
        book_reason_calendar_conflict: "(Conflict with an existing calendar event)",
        book_detail_label: "Detail",
        book_error_label: "Error",
        book_btn_mailto: "Send by Email",
        book_btn_whatsapp: "Send via WhatsApp",
        book_mail_subject: "BPGPlanTech Booking",
        contact_title: "Ready to elevate your operation?",
        contact_desc: "Send us a direct message and let's design the best technology, audiovisual, or maintenance management solution for your business.",
        contact_cta: "Message on WhatsApp Now",
        contact_location: "📍 Gramado & Canela - RS, Brazil",
        footer_copy: "© 2026 BPGPlanTech — Planning, Technology, Audiovisual & Maintenance Management. All rights reserved.",
        float_whats: "WhatsApp"
      },
      es: {
        meta_title: "BPGPlanTech — Tecnología, Audiovisual y Gestión de Mantenimiento",
        meta_desc: "Proyectos de TI, sistemas audiovisuales profesionales y gestión estratégica de mantenimiento con informes claros. Gramado y Canela - RS, Brasil.",
        nav_solutions: "Soluciones",
        nav_about: "Nosotros",
        nav_booking: "Agendar",
        nav_contact: "Contacto",
        nav_whatsapp: "Hablar por WhatsApp",
        wa_msg_nav: "¡Hola! Me gustaría solicitar un presupuesto con BPGPlanTech.",
        wa_msg_contact: "¡Hola! Visité el sitio web de BPGPlanTech y me gustaría conversar.",
        wa_msg_float: "¡Hola! Me gustaría recibir más información sobre BPGPlanTech.",
        hero_badge: "Tecnología • Audiovisual • Gestión de Mantenimiento",
        hero_title: "Planificación técnica y <span>tecnología</span> para operaciones de alto rendimiento.",
        hero_desc: "Integramos proyectos de TI, sistemas audiovisuales profesionales y gestión estratégica de mantenimiento con informes claros para dar previsibilidad y control a tu negocio.",
        hero_cta_primary: "Agendar Reunión",
        hero_cta_secondary: "Conocer Soluciones",
        hero_cta_reports: "Conoce soluciones de informes",
        services_title: "Nuestros Pilares de Actuación",
        services_subtitle: "Soluciones a medida que unen visión técnica de campo, organización de procesos y enfoque en resultados.",
        p1_title: "Proyectos de Tecnología (TI)",
        p1_desc: "Estructuración y consultoría tecnológica para garantizar estabilidad, seguridad y continuidad en la operación de tu empresa.",
        p1_li1: "Infraestructura de redes y servidores",
        p1_li2: "Consultoría y soporte técnico especializado",
        p1_li3: "Optimización de sistemas y puntos de venta (POS)",
        p1_li4: "Estandarización de activos de TI",
        p2_title: "Audiovisual (Proyección y Sonido)",
        p2_desc: "Implementación y configuración de ambientes inmersivos con audio, video y automatización de alto estándar.",
        p2_li1: "Sistemas de proyección y pantallas gigantes",
        p2_li2: "Sonorización ambiental y profesional",
        p2_li3: "Automatización de escenarios y control",
        p2_li4: "Mantenimiento preventivo de equipos AV",
        p3_title: "Gestión de Mantenimiento",
        p3_desc: "Transforma el mantenimiento correctivo en control total con flujos organizados en Trello e indicadores de gestión.",
        p3_li1: "Implementación de tableros y rutinas en Trello",
        p3_li2: "Informes mensuales con KPIs claros",
        p3_li3: "Control de preventivos y órdenes de trabajo",
        p3_li4: "Gestión de turnos y estandarización técnica",
        p3_cta_reports: "Conoce soluciones de informes",
        about_title: "De la estrategia al campo: ejecución sin fricción.",
        about_p1: "<strong>BPGPlanTech</strong> nació con el propósito de reducir la improvisación en la gestión técnica de las empresas. Combinamos experiencia práctica en operaciones complejas con herramientas modernas de planificación y datos.",
        about_p2: "Atendemos a empresas que necesitan socios confiables para diseñar, implementar y mantener su infraestructura funcionando sin paradas inesperadas.",
        stat1_title: "3 Pilares",
        stat1_desc: "TI, Audiovisual y Mantenimiento integrados",
        stat2_title: "Datos Reales",
        stat2_desc: "Informes y KPIs para la toma de decisiones",
        stat3_title: "Serra Gaúcha",
        stat3_desc: "Atención presencial y consultoría remota",
        stat4_title: "A Medida",
        stat4_desc: "Proyectos escalables según tu operación",
        book_badge: "Agenda Online",
        book_title: "Agenda una reunión técnica",
        book_subtitle: "Elige la fecha, el horario y el tema. Tu solicitud llega directo al correo Google de BPGPlanTech y entra en nuestra agenda.",
        book_label_name: "Nombre completo *",
        book_ph_name: "Tu nombre",
        book_label_company: "Empresa",
        book_ph_company: "Nombre de la empresa (opcional)",
        book_label_email: "Tu correo *",
        book_ph_email: "tu@empresa.com",
        book_label_phone: "WhatsApp / Teléfono *",
        book_ph_phone: "+55 (54) 9 9999-9999",
        book_label_service: "Tema / Pilar *",
        book_opt_ti: "Proyectos de Tecnología (TI)",
        book_opt_av: "Audiovisual (Proyección y Sonido)",
        book_opt_maint: "Gestión de Mantenimiento (Trello / KPIs)",
        book_opt_other: "Otro tema",
        book_label_date: "Fecha deseada *",
        book_label_time: "Horario (Brasilia / GMT-3) *",
        book_opt_time_default: "Selecciona un horario",
        book_opt_time_loading: "Consultando agenda...",
        book_opt_time_full: "Sin horarios disponibles en esta fecha",
        book_slot_busy: "Ocupado",
        book_slot_past: "Finalizado",
        book_slots_loading: "Verificando horarios disponibles...",
        book_slots_available_one: "1 horario disponible para esta fecha.",
        book_slots_available_many: "{n} horarios disponibles para esta fecha.",
        book_slots_none: "Todos los horarios de esta fecha están ocupados o finalizados. Elige otra fecha.",
        book_slots_error: "No se pudo consultar la agenda ahora, pero la disponibilidad se verificará al enviar.",
        book_label_notes: "Resumen de la necesidad",
        book_ph_notes: "Describe brevemente tu proyecto, ubicación o consulta...",
        book_note: "Recibirás confirmación en el correo indicado. La reunión estándar dura 1 hora (online o presencial en Gramado/Canela).",
        book_submit: "Solicitar Turno",
        book_sending: "Enviando...",
        book_msg_success: "¡Solicitud registrada! Enviamos la confirmación y la invitación de Google Calendar a tu correo.",
        book_msg_conflict: "Ese horario ya está ocupado en nuestra agenda. Elige otra fecha u horario, por favor.",
        book_msg_past: "Elige una fecha y un horario futuros.",
        book_msg_validation: "Completa correctamente nombre, correo válido, teléfono, fecha y un horario disponible.",
        book_msg_error: "No fue posible completar el envío automático ahora. Puedes enviar los datos por correo o WhatsApp abajo:",
        book_msg_unconfigured: "La integración automática de la agenda aún está en configuración. Por ahora, envía tu solicitud prellenada por correo o WhatsApp:",
        book_email_warn_prefix: "Obs. correo: ",
        book_reason_cache_lock: "(Bloqueo temporal de 30s tras el envío anterior)",
        book_reason_calendar_conflict: "(Conflicto con un evento existente en la agenda)",
        book_detail_label: "Detalle",
        book_error_label: "Error",
        book_btn_mailto: "Enviar por Correo",
        book_btn_whatsapp: "Enviar por WhatsApp",
        book_mail_subject: "Agendamiento BPGPlanTech",
        contact_title: "¿Listo para elevar el nivel de tu operación?",
        contact_desc: "Envíanos un mensaje directo y diseñemos la mejor solución de tecnología, audiovisual o gestión de mantenimiento para tu empresa.",
        contact_cta: "Escribir por WhatsApp Ahora",
        contact_location: "📍 Gramado y Canela - RS, Brasil",
        footer_copy: "© 2026 BPGPlanTech — Planificación, Tecnología, Audiovisual y Gestión de Mantenimiento. Todos los derechos reservados.",
        float_whats: "WhatsApp"
      }
    };

    const statusBox = document.getElementById("bpg-booking-status");
    const form = document.getElementById("bpg-booking-form");
    const submitBtn = document.getElementById("bpg-book-submit");
    const dateInput = document.getElementById("bpg-date");
    const timeSelect = document.getElementById("bpg-time");
    const timeHint = document.getElementById("bpg-time-hint");

    function getBrasiliaTodayString() {
      try {
        return new Intl.DateTimeFormat("en-CA", {
          timeZone: "America/Sao_Paulo",
          year: "numeric",
          month: "2-digit",
          day: "2-digit"
        }).format(new Date());
      } catch (e) {
        const now = new Date();
        const pad = (n) => String(n).padStart(2, "0");
        return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      }
    }

    function isSlotPastBrasilia(dateStr, timeStr) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
      const slotDate = new Date(`${dateStr}T${timeStr}:00-03:00`);
      return !isNaN(slotDate.getTime()) && slotDate.getTime() <= Date.now();
    }

    if (dateInput) {
      dateInput.min = getBrasiliaTodayString();
    }

    function setTimeHint(text, stateClass) {
      if (!timeHint) return;
      timeHint.textContent = text || "";
      timeHint.className = stateClass ? `bpg-field-hint ${stateClass}` : "bpg-field-hint";
    }

    function renderTimeSelect() {
      if (!timeSelect) return;
      const dict = translations[currentLang];
      const dateVal = dateInput ? dateInput.value : "";
      const prevVal = timeSelect.value;

      timeSelect.innerHTML = "";

      const defaultOpt = document.createElement("option");
      defaultOpt.value = "";
      timeSelect.appendChild(defaultOpt);

      if (lastAvailability && lastAvailability.status === "loading" && lastAvailability.date === dateVal) {
        defaultOpt.textContent = dict.book_opt_time_loading;
        timeSelect.disabled = true;
        timeSelect.value = "";
        setTimeHint(dict.book_slots_loading, "is-loading");
        return;
      }

      timeSelect.disabled = false;
      const hasLoaded = Boolean(lastAvailability && lastAvailability.status === "loaded" && lastAvailability.date === dateVal);
      const hasError = Boolean(lastAvailability && lastAvailability.status === "error" && lastAvailability.date === dateVal);

      let availableCount = 0;

      TIME_SLOTS.forEach((slot) => {
        const opt = document.createElement("option");
        opt.value = slot;

        const isPast = dateVal && ((hasLoaded && lastAvailability.past.has(slot)) || isSlotPastBrasilia(dateVal, slot));
        const isBusy = Boolean(hasLoaded && lastAvailability.busy.has(slot));

        if (isPast) {
          opt.disabled = true;
          opt.textContent = `${slot} — ${dict.book_slot_past}`;
        } else if (isBusy) {
          opt.disabled = true;
          opt.textContent = `${slot} — ${dict.book_slot_busy}`;
        } else {
          opt.textContent = slot;
          availableCount += 1;
        }

        timeSelect.appendChild(opt);
      });

      defaultOpt.textContent = (dateVal && availableCount === 0)
        ? dict.book_opt_time_full
        : dict.book_opt_time_default;

      const canKeepPrev = prevVal && Array.from(timeSelect.options).some((opt) => opt.value === prevVal && !opt.disabled);
      timeSelect.value = canKeepPrev ? prevVal : "";

      if (!dateVal) {
        setTimeHint("", "");
      } else if (hasError) {
        setTimeHint(dict.book_slots_error, "is-warning");
      } else if (hasLoaded) {
        if (availableCount === 0) {
          setTimeHint(dict.book_slots_none, "is-warning");
        } else if (availableCount === 1) {
          setTimeHint(dict.book_slots_available_one, "is-ok");
        } else {
          setTimeHint(dict.book_slots_available_many.replace("{n}", String(availableCount)), "is-ok");
        }
      } else {
        setTimeHint("", "");
      }
    }

    async function fetchAvailability(dateStr) {
      const reqId = ++availRequestId;

      if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        lastAvailability = null;
        renderTimeSelect();
        return;
      }

      if (dateStr < getBrasiliaTodayString()) {
        lastAvailability = { date: dateStr, busy: new Set(), past: new Set(TIME_SLOTS), status: "loaded" };
        renderTimeSelect();
        return;
      }

      if (!BOOKING_ENDPOINT || BOOKING_ENDPOINT.indexOf("COLE_AQUI") !== -1) {
        lastAvailability = null;
        renderTimeSelect();
        return;
      }

      lastAvailability = { date: dateStr, busy: new Set(), past: new Set(), status: "loading" };
      renderTimeSelect();

      try {
        const url = `${BOOKING_ENDPOINT}?date=${encodeURIComponent(dateStr)}&_t=${Date.now()}`;
        const response = await fetch(url, { method: "GET", redirect: "follow" });
        const rawText = await response.text();
        let data = null;
        try {
          data = JSON.parse(rawText);
        } catch (parseErr) {
          console.error("Resposta inesperada ao consultar horários:", rawText.slice(0, 500));
        }

        if (reqId !== availRequestId) return;

        if (data && data.ok && Array.isArray(data.busy)) {
          lastAvailability = {
            date: dateStr,
            busy: new Set(data.busy),
            past: new Set(Array.isArray(data.past) ? data.past : []),
            status: "loaded"
          };
        } else {
          console.error("Retorno inválido de disponibilidade:", data || rawText.slice(0, 500));
          lastAvailability = { date: dateStr, busy: new Set(), past: new Set(), status: "error" };
        }
      } catch (err) {
        if (reqId !== availRequestId) return;
        console.error("Erro ao consultar disponibilidade:", err);
        lastAvailability = { date: dateStr, busy: new Set(), past: new Set(), status: "error" };
      }

      renderTimeSelect();
    }

    if (dateInput) {
      dateInput.addEventListener("change", () => {
        fetchAvailability(dateInput.value);
      });
    }

    function getServiceText(code, lang) {
      const dict = translations[lang] || translations.pt;
      const map = {
        ti: dict.book_opt_ti,
        av: dict.book_opt_av,
        manutencao: dict.book_opt_maint,
        outro: dict.book_opt_other
      };
      return map[code] || code;
    }

    function buildFallbackText(payload, lang) {
      const serviceName = getServiceText(payload.service, lang);
      return [
        `BPGPlanTech - ${translations[lang].book_mail_subject}`,
        `Nome: ${payload.name}`,
        payload.company ? `Empresa: ${payload.company}` : "",
        `E-mail: ${payload.email}`,
        `Telefone/WhatsApp: ${payload.phone}`,
        `Assunto: ${serviceName}`,
        `Data: ${payload.date}`,
        `Horário (GMT-3): ${payload.time}`,
        payload.notes ? `Resumo: ${payload.notes}` : ""
      ].filter(Boolean).join("\n");
    }

    function formatExtraInfo(extraInfo, dict) {
      if (!extraInfo) return "";
      if (extraInfo.kind === "email_warnings") {
        return dict.book_email_warn_prefix + extraInfo.value.join(" | ");
      }
      if (extraInfo.kind === "conflict_reason") {
        return extraInfo.value === "cache_lock"
          ? dict.book_reason_cache_lock
          : dict.book_reason_calendar_conflict;
      }
      if (extraInfo.kind === "validation_reason") {
        return `(${dict.book_detail_label}: ${extraInfo.value})`;
      }
      if (extraInfo.kind === "server_detail") {
        return `(${dict.book_error_label}: ${extraInfo.value})`;
      }
      return "";
    }

    function renderStatus(type, msgKey, fallbackPayload, extraInfo) {
      lastStatus = { type, msgKey, fallbackPayload, extraInfo: extraInfo || null };
      if (!statusBox) return;

      const dict = translations[currentLang];
      statusBox.innerHTML = "";
      statusBox.className = `bpg-status show ${type === "success" ? "bpg-status-success" : "bpg-status-error"}`;

      const textEl = document.createElement("div");
      textEl.textContent = dict[msgKey] || "";
      statusBox.appendChild(textEl);

      const extraText = formatExtraInfo(extraInfo, dict);
      if (extraText) {
        const extraEl = document.createElement("div");
        extraEl.textContent = extraText;
        statusBox.appendChild(extraEl);
      }

      if (fallbackPayload) {
        const actions = document.createElement("div");
        actions.className = "bpg-status-actions";

        const bodyText = buildFallbackText(fallbackPayload, currentLang);
        const subject = `${dict.book_mail_subject} - ${fallbackPayload.name}`;

        const mailLink = document.createElement("a");
        mailLink.className = "bpg-status-link";
        mailLink.href = `mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
        mailLink.textContent = dict.book_btn_mailto;

        const waLink = document.createElement("a");
        waLink.className = "bpg-status-link";
        waLink.target = "_blank";
        waLink.rel = "noopener noreferrer";
        waLink.href = `https://wa.me/${PHONE}?text=${encodeURIComponent(bodyText)}`;
        waLink.textContent = dict.book_btn_whatsapp;

        actions.appendChild(mailLink);
        actions.appendChild(waLink);
        statusBox.appendChild(actions);
      }
    }

    function setLanguage(lang) {
      if (!translations[lang]) lang = "pt";
      currentLang = lang;
      const dict = translations[lang];

      document.documentElement.lang = LANG_HTML[lang];
      document.title = dict.meta_title;

      const metaDesc = document.getElementById("bpg-meta-desc");
      if (metaDesc) metaDesc.setAttribute("content", dict.meta_desc);

      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (dict[key] !== undefined) el.textContent = dict[key];
      });

      document.querySelectorAll("[data-i18n-html]").forEach((el) => {
        const key = el.getAttribute("data-i18n-html");
        if (dict[key] !== undefined) el.innerHTML = dict[key];
      });

      document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
        const key = el.getAttribute("data-i18n-placeholder");
        if (dict[key] !== undefined) el.setAttribute("placeholder", dict[key]);
      });

      document.querySelectorAll("[data-i18n-wa]").forEach((el) => {
        const key = el.getAttribute("data-i18n-wa");
        if (dict[key] !== undefined) {
          el.setAttribute("href", `https://wa.me/${PHONE}?text=${encodeURIComponent(dict[key])}`);
        }
      });

      document.querySelectorAll(".bpg-lang-btn").forEach((btn) => {
        const isActive = btn.getAttribute("data-lang") === lang;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });

      renderTimeSelect();

      if (lastStatus) {
        renderStatus(lastStatus.type, lastStatus.msgKey, lastStatus.fallbackPayload, lastStatus.extraInfo);
      }

      try {
        localStorage.setItem("bpg_lang", lang);
      } catch (e) {}
    }

    function getInitialLanguage() {
      try {
        const urlLang = new URLSearchParams(window.location.search).get("lang");
        if (urlLang && translations[urlLang.toLowerCase()]) {
          return urlLang.toLowerCase();
        }
        const saved = localStorage.getItem("bpg_lang");
        if (saved && translations[saved]) return saved;
      } catch (e) {}

      const browser = (navigator.language || navigator.userLanguage || "pt").toLowerCase();
      if (browser.startsWith("en")) return "en";
      if (browser.startsWith("es")) return "es";
      return "pt";
    }

    document.querySelectorAll(".bpg-lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        setLanguage(btn.getAttribute("data-lang"));
      });
    });

    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const selectedOption = timeSelect && timeSelect.selectedIndex >= 0
          ? timeSelect.options[timeSelect.selectedIndex]
          : null;

        const payload = {
          name: document.getElementById("bpg-name").value.trim(),
          company: document.getElementById("bpg-company").value.trim(),
          email: document.getElementById("bpg-email").value.trim(),
          phone: document.getElementById("bpg-phone").value.trim(),
          service: document.getElementById("bpg-service").value,
          date: dateInput ? dateInput.value : "",
          time: timeSelect ? timeSelect.value : "",
          notes: document.getElementById("bpg-notes").value.trim(),
          lang: currentLang
        };

        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email);
        if (!payload.name || !emailOk || !payload.phone || !payload.date || !payload.time || (selectedOption && selectedOption.disabled)) {
          renderStatus("error", "book_msg_validation", null);
          return;
        }

        if (payload.date < getBrasiliaTodayString() || isSlotPastBrasilia(payload.date, payload.time)) {
          renderStatus("error", "book_msg_past", null);
          fetchAvailability(payload.date);
          return;
        }

        if (!BOOKING_ENDPOINT || BOOKING_ENDPOINT.indexOf("COLE_AQUI") !== -1) {
          renderStatus("error", "book_msg_unconfigured", payload);
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = translations[currentLang].book_sending;

        try {
          const response = await fetch(BOOKING_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            redirect: "follow",
            body: JSON.stringify(payload)
          });

          const rawText = await response.text();
          let result = null;
          try {
            result = JSON.parse(rawText);
          } catch (parseErr) {
            console.error("Resposta inesperada do Apps Script:", rawText.slice(0, 500));
          }

          if (result && result.ok && result.eventCreated !== false && !result.skipped) {
            const extraInfo = (result.emailWarnings && result.emailWarnings.length)
              ? { kind: "email_warnings", value: result.emailWarnings }
              : null;
            renderStatus("success", "book_msg_success", null, extraInfo);
            availRequestId += 1;
            lastAvailability = null;
            form.reset();
            if (dateInput) dateInput.min = getBrasiliaTodayString();
            renderTimeSelect();
          } else if (result && result.error === "conflict") {
            const extraInfo = result.reason
              ? { kind: "conflict_reason", value: result.reason }
              : null;
            renderStatus("error", "book_msg_conflict", null, extraInfo);
            fetchAvailability(payload.date);
          } else if (result && result.error === "past") {
            renderStatus("error", "book_msg_past", null);
            fetchAvailability(payload.date);
          } else if (result && result.error === "validation") {
            const extraInfo = result.reason
              ? { kind: "validation_reason", value: result.reason }
              : null;
            renderStatus("error", "book_msg_validation", null, extraInfo);
          } else {
            console.error("Retorno do agendamento:", result || rawText.slice(0, 500));
            const extraInfo = (result && result.detail)
              ? { kind: "server_detail", value: result.detail }
              : null;
            renderStatus("error", "book_msg_error", payload, extraInfo);
          }
        } catch (err) {
          console.error("Falha na requisição do agendamento:", err);
          renderStatus("error", "book_msg_error", payload);
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = translations[currentLang].book_submit;
        }
      });
    }

    setLanguage(getInitialLanguage());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBpgSite);
  } else {
    initBpgSite();
  }
})();