import {
  CefrLevel,
  ConversationScenario,
  LessonModule,
  LevelOverview,
  PhraseItem,
  SixMonthMilestone,
  SoundDrill,
} from "../types/learning";
import { EXTRA_PHRASES_BY_LESSON } from "./extraDailyPhrases";

export const DAILY_SESSION_MINUTES = 30;
export const DAILY_PHRASES_COUNT = 9;
export const SECTION_TARGET_HOURS = 30;
export const SECTION_TARGET_MINUTES = SECTION_TARGET_HOURS * 60;

export const LEVEL_OVERVIEWS: LevelOverview[] = [
  {
    level: "A1",
    nameEs: "Nivel A1 · Base cotidiana",
    goalEs: "Resolver pedidos, compras, pagos y cortesía esencial con claridad.",
    recommendedForEs: "Mes 1 del plan: ideal para activar el oído y perder el miedo a hablar.",
  },
  {
    level: "A2",
    nameEs: "Nivel A2 · Autonomía en ciudad y trabajo",
    goalEs: "Moverte por la ciudad, contar tu rutina o anécdotas y entender enlaces rápidos.",
    recommendedForEs: "Meses 2 y 3 del plan: transición clave hacia conversaciones reales.",
  },
  {
    level: "B1",
    nameEs: "Nivel B1 · Reuniones y gestiones reales",
    goalEs: "Expresar opiniones con tacto, resolver citas telefónicas y entender charlas de 5 minutos.",
    recommendedForEs: "Mes 4 del plan: ya entiendes ideas principales y respondes sin bloquearse.",
  },
  {
    level: "B2",
    nameEs: "Nivel B2 · Fluidez profesional y matices",
    goalEs: "Entender ritmo nativo, suavizar desacuerdos y negociar con expresiones naturales.",
    recommendedForEs: "Meses 5 y 6 del plan: comprensión ágil y habla autónoma de adulto.",
  },
];

export const SIX_MONTH_PLAN: SixMonthMilestone[] = [
  {
    month: 1,
    weeksLabel: "Semanas 1–4 · Días 1–30",
    level: "A1",
    titleEs: "Mes 1 · Oído inicial y supervivencia diaria",
    listeningGoalEs: "Captar palabras clave en pedidos, precios y preguntas cortas sin traducir todo.",
    speakingGoalEs: "Pronunciar sonidos base (th, s inicial, vocales cortas) y pedir en cafeterías o tiendas.",
    dailyMinutes: 30,
    sectionIds: ["a1-s1-coffee", "a1-s2-errands"],
    classOpeningEs:
      "Mes 1, semana inicial. Empezamos entrenando oído y pedidos cotidianos: ¿cómo pedirías en inglés un café con leche de avena para llevar?",
    classOpeningEn: "Could I get an iced latte with oat milk to go, please?",
    classHintEs: "Empieza con 'Could I get...' o dímelo primero en español para traducirlo juntos.",
  },
  {
    month: 2,
    weeksLabel: "Semanas 5–8 · Días 31–60",
    level: "A2",
    titleEs: "Mes 2 · Desplazamientos y rutina laboral",
    listeningGoalEs: "Entender indicaciones de transporte, horarios y mensajes breves de trabajo.",
    speakingGoalEs: "Preguntar rutas, avisar retrasos con tacto y enlazar palabras sin pausas robóticas.",
    dailyMinutes: 30,
    sectionIds: ["a2-s1-city", "a2-s2-office"],
    classOpeningEs:
      "Mes 2 de tu plan. Hoy practicamos autonomía en trabajo y ciudad: ¿cómo avisarías con naturalidad que vas 10 minutos tarde a una reunión?",
    classOpeningEn: "Sorry, I'm running a little behind schedule today.",
    classHintEs: "Prueba usar 'running behind schedule' y cuida la suavidad de 'little'.",
  },
  {
    month: 3,
    weeksLabel: "Semanas 9–12 · Días 61–90",
    level: "A2",
    titleEs: "Mes 3 · Pasado, planes y habla rápida real",
    listeningGoalEs: "Reconocer reducciones reales ('gonna', 'did you', '-ed') en relatos cotidianos.",
    speakingGoalEs: "Contar qué hiciste ayer o qué planeas el fin de semana en 3–4 frases seguidas.",
    dailyMinutes: 30,
    sectionIds: ["a2-s3-stories"],
    classOpeningEs:
      "Mitad del camino: Mes 3. Aquí dejas las frases sueltas y empiezas a contar experiencias: cuéntame en inglés qué hiciste ayer por la tarde o qué planes tienes esta semana.",
    classOpeningEn: "Yesterday I ended up working late, so I'm going to take it easy tonight.",
    classHintEs: "Usa pasado simple o 'I'm going to...' (gonna) con ritmo natural.",
  },
  {
    month: 4,
    weeksLabel: "Semanas 13–16 · Días 91–120",
    level: "B1",
    titleEs: "Mes 4 · Opinión propia, llamadas y gestiones",
    listeningGoalEs: "Comprender el 75% de llamadas de servicio, citas médicas y reuniones de equipo.",
    speakingGoalEs: "Reprogramar citas, aclarar errores en reservas y expresar desacuerdo educado.",
    dailyMinutes: 30,
    sectionIds: ["b1-s1-meetings", "b1-s2-services"],
    classOpeningEs:
      "Mes 4, nivel B1. Ya puedes sostener gestiones reales: imagina que hubo un error en tu reserva de hotel; explícamelo en recepción.",
    classOpeningEn: "Excuse me, there seems to be a mix-up with my reservation.",
    classHintEs: "Prueba 'There seems to be...' para sonar firme y educado a la vez.",
  },
  {
    month: 5,
    weeksLabel: "Semanas 17–20 · Días 121–150",
    level: "B2",
    titleEs: "Mes 5 · Comprensión fluida y lenguaje indirecto",
    listeningGoalEs: "Seguir conversaciones adultas a ritmo nativo captando matices y phrasal verbs.",
    speakingGoalEs: "Posponer decisiones con tacto y explicar motivos sin traducciones literales del español.",
    dailyMinutes: 30,
    sectionIds: ["b2-s1-nuance"],
    classOpeningEs:
      "Mes 5: entramos en fluidez y matices. ¿Cómo dirías con tacto que prefieres esperar antes de confirmar hasta recibir respuesta del equipo?",
    classOpeningEn: "I'd rather hold off on that until we hear back from the team.",
    classHintEs: "Intenta combinar 'I'd rather...' con 'hold off on'.",
  },
  {
    month: 6,
    weeksLabel: "Semanas 21–24 · Días 151–180",
    level: "B2",
    titleEs: "Mes 6 · Conversación autónoma y negociación",
    listeningGoalEs: "Entender conversaciones cotidianas y profesionales sin apoyo visual.",
    speakingGoalEs: "Negociar plazos, resumir acuerdos y hablar con seguridad y entonación natural.",
    dailyMinutes: 30,
    sectionIds: ["b2-s2-negotiation"],
    classOpeningEs:
      "Mes 6, recta final para hablar y entender con autonomía. Un cliente pide adelantar la entrega al jueves: pide margen de maniobra con diplomacia.",
    classOpeningEn: "To be fair, we didn't factor in the review round. Is there any wiggle room on the timeline?",
    classHintEs: "Usa 'To be fair...' o 'wiggle room' para negociar sin rigidez.",
  },
];

const BASE_LESSON_MODULES: LessonModule[] = [
  // ======================== LEVEL A1 (MES 1) ========================
  {
    id: "a1-s1-coffee",
    sectionCode: "Sección 1.1",
    titleEs: "Cafeterías, restaurantes y pedidos",
    subtitleEs: "Pide bebidas, consulta ingredientes y responde con naturalidad en mostradores.",
    level: "A1",
    monthNumber: 1,
    durationMin: 4,
    imageUrl: "/src/assets/images/scene_coffee_shop_1795774709980.jpg",
    imageAlt: "Mostrador de cafetería moderna con café latte sobre mesa de roble",
    phrases: [
      {
        id: "cf-1",
        lessonId: "a1-s1-coffee",
        level: "A1",
        category: "Café y pedidos",
        english: "Could I get an iced latte with oat milk?",
        spanish: "¿Me podrías dar un latte frío con leche de avena?",
        ipa: "/kʊd aɪ ɡɛt ən aɪst ˈlɑːteɪ wɪð oʊt mɪlk/",
        spanishApprox: "cud-ai guet an aist lá-tei uid out milk",
        linkingTipEs:
          "Enlaza 'Could I' como 'cu-dai' y suaviza la 't' de 'latte' casi como una 'r' suave americana.",
        contextEs:
          "Es la forma estándar, educada y directa de pedir como un adulto nativo en cualquier cafetería.",
        words: [
          { text: "Could", phonetic: "/kʊd/", stress: false, noteEs: "Sin pronunciar la 'l'" },
          { text: "I", phonetic: "/aɪ/", stress: false, noteEs: "Se une a 'could': cu-dai" },
          { text: "get", phonetic: "/ɡɛt/", stress: true, noteEs: "Verbo principal acentuado" },
          { text: "an", phonetic: "/ən/", stress: false, noteEs: "Vocal neutra corta (schwa)" },
          { text: "iced", phonetic: "/aɪst/", stress: true, noteEs: "Termina en /st/, sin sílaba extra" },
          { text: "latte", phonetic: "/ˈlɑːteɪ/", stress: true, noteEs: "Acento en la primera sílaba" },
          { text: "with", phonetic: "/wɪð/", stress: false, noteEs: "Termina con 'th' suave vibrante" },
          { text: "oat", phonetic: "/oʊt/", stress: true, noteEs: "Vocal larga /ou/" },
          { text: "milk?", phonetic: "/mɪlk/", stress: true, noteEs: "Vocal corta relajada /ɪ/" },
        ],
        clozePrompt: {
          before: "Could I",
          missing: "get",
          after: "an iced latte with oat milk?",
          options: ["get", "make", "give"],
          explanationEs: "En mostradores, 'Could I get...' equivale a '¿Me das...?' y suena mucho más cortés que 'Give me'.",
        },
      },
      {
        id: "cf-2",
        lessonId: "a1-s1-coffee",
        level: "A1",
        category: "Café y pedidos",
        english: "I'll have it to go, please.",
        spanish: "Lo quiero para llevar, por favor.",
        ipa: "/aɪl hæv ɪt tə ɡoʊ pliːz/",
        spanishApprox: "ail jav it tu gou plis",
        linkingTipEs:
          "Contrae 'I will' en 'I'll' (/aɪl/) en un solo golpe y une 'have it' como 'ha-vit'.",
        contextEs:
          "Respuesta directa cuando el personal pregunta 'For here or to go?'.",
        words: [
          { text: "I'll", phonetic: "/aɪl/", stress: false, noteEs: "Contracción rápida de I will" },
          { text: "have", phonetic: "/hæv/", stress: true, noteEs: "H aspirada suave" },
          { text: "it", phonetic: "/ɪt/", stress: false, noteEs: "Vocal corta /ɪ/" },
          { text: "to", phonetic: "/tə/", stress: false, noteEs: "Se reduce a 'ta' átono" },
          { text: "go,", phonetic: "/ɡoʊ/", stress: true, noteEs: "Sílaba tónica final" },
          { text: "please.", phonetic: "/pliːz/", stress: false, noteEs: "Termina con 'z' vibrante" },
        ],
        clozePrompt: {
          before: "I'll have it",
          missing: "to go",
          after: ", please.",
          options: ["to go", "for take", "going out"],
          explanationEs: "En inglés cotidiano se dice 'to go' (EE. UU.) o 'takeaway' (Reino Unido).",
        },
      },
      {
        id: "cf-3",
        lessonId: "a1-s1-coffee",
        level: "A1",
        category: "Café y pedidos",
        english: "Do you have anything dairy-free?",
        spanish: "¿Tienen algo sin lácteos?",
        ipa: "/duː juː hæv ˈɛniθɪŋ ˈdɛri friː/",
        spanishApprox: "du yu jav é-ni-zing dé-ri fri",
        linkingTipEs:
          "Acentúa la primera sílaba de 'anything' (/ˈɛniθɪŋ/) y suelta aire suavemente en la 'th'.",
        contextEs:
          "Útil para restricciones alimentarias; puedes cambiar 'dairy-free' por 'gluten-free' o 'decaf'.",
        words: [
          { text: "Do", phonetic: "/duː/", stress: false },
          { text: "you", phonetic: "/jə/", stress: false, noteEs: "En habla rápida suena casi 'dya'" },
          { text: "have", phonetic: "/hæv/", stress: true },
          { text: "anything", phonetic: "/ˈɛniθɪŋ/", stress: true, noteEs: "'th' sin vibración" },
          { text: "dairy-free?", phonetic: "/ˈdɛri friː/", stress: true },
        ],
        clozePrompt: {
          before: "Do you have",
          missing: "anything",
          after: "dairy-free?",
          options: ["anything", "nothing", "anyone"],
          explanationEs: "En preguntas sobre opciones del menú, 'anything' significa 'alguna cosa / algo'.",
        },
      },
    ],
  },
  {
    id: "a1-s2-errands",
    sectionCode: "Sección 1.2",
    titleEs: "Compras, pagos y gestiones rápidas",
    subtitleEs: "Resuelve pagos sin contacto, recibos y consultas en tiendas o mercados.",
    level: "A1",
    monthNumber: 1,
    durationMin: 3,
    imageUrl: "/src/assets/images/scene_grocery_errands_1795774711742.jpg",
    imageAlt: "Mostrador luminoso de mercado local con frutas frescas y bolsas de papel",
    phrases: [
      {
        id: "ge-1",
        lessonId: "a1-s2-errands",
        level: "A1",
        category: "Compras y pagos",
        english: "I'm just browsing for now, thanks.",
        spanish: "Solo estoy mirando por ahora, gracias.",
        ipa: "/aɪm dʒʌst ˈbraʊzɪŋ fɔːr naʊ θæŋks/",
        spanishApprox: "aim yast bráu-sing for nau zanks",
        linkingTipEs:
          "Enlaza 'I'm just' suave y marca bien el diptongo /aʊ/ de 'browsing' y 'now'.",
        contextEs:
          "La forma más natural de responder cuando un vendedor se ofrece a ayudarte.",
        words: [
          { text: "I'm", phonetic: "/aɪm/", stress: false },
          { text: "just", phonetic: "/dʒʌst/", stress: false },
          { text: "browsing", phonetic: "/ˈbraʊzɪŋ/", stress: true, noteEs: "Z vibrante en el centro" },
          { text: "for", phonetic: "/fər/", stress: false },
          { text: "now,", phonetic: "/naʊ/", stress: true },
          { text: "thanks.", phonetic: "/θæŋks/", stress: false },
        ],
        clozePrompt: {
          before: "I'm just",
          missing: "browsing",
          after: "for now, thanks.",
          options: ["browsing", "watching", "seeing"],
          explanationEs: "En tiendas, 'browsing' significa mirar sin buscar algo concreto todavía.",
        },
      },
      {
        id: "ge-2",
        lessonId: "a1-s2-errands",
        level: "A1",
        category: "Compras y pagos",
        english: "Do you take contactless or Apple Pay?",
        spanish: "¿Aceptan pago sin contacto o Apple Pay?",
        ipa: "/duː juː teɪk ˈkɑːntæktləs ɔːr ˈæpəl peɪ/",
        spanishApprox: "du yu teik kón-takt-les or á-pol pei",
        linkingTipEs:
          "Mantén firme el acento en la primera sílaba de 'contactless' (/ˈkɑːntæktləs/).",
        contextEs:
          "Pregunta directa y cotidiana en caja para saber qué métodos de pago aceptan.",
        words: [
          { text: "Do", phonetic: "/duː/", stress: false },
          { text: "you", phonetic: "/juː/", stress: false },
          { text: "take", phonetic: "/teɪk/", stress: true, noteEs: "En cajas, 'take' = aceptar" },
          { text: "contactless", phonetic: "/ˈkɑːntæktləs/", stress: true },
          { text: "or", phonetic: "/ɔːr/", stress: false },
          { text: "Apple", phonetic: "/ˈæpəl/", stress: true },
          { text: "Pay?", phonetic: "/peɪ/", stress: true },
        ],
        clozePrompt: {
          before: "Do you",
          missing: "take",
          after: "contactless or Apple Pay?",
          options: ["take", "use", "receive"],
          explanationEs: "Para preguntar si aceptan tarjeta o efectivo se usa 'Do you take...'.",
        },
      },
      {
        id: "ge-3",
        lessonId: "a1-s2-errands",
        level: "A1",
        category: "Compras y pagos",
        english: "Could I get a receipt, please?",
        spanish: "¿Me podría dar un recibo, por favor?",
        ipa: "/kʊd aɪ ɡɛt ə rɪˈsiːt pliːz/",
        spanishApprox: "cu-dai guet a ri-sít plis",
        linkingTipEs:
          "En 'receipt', la 'p' es completamente muda (/rɪˈsiːt/) y el acento va en la segunda sílaba.",
        contextEs:
          "Imprescindible para gastos de viaje, reembolsos o devoluciones.",
        words: [
          { text: "Could", phonetic: "/kʊd/", stress: false },
          { text: "I", phonetic: "/aɪ/", stress: false },
          { text: "get", phonetic: "/ɡɛt/", stress: true },
          { text: "a", phonetic: "/ə/", stress: false },
          { text: "receipt,", phonetic: "/rɪˈsiːt/", stress: true, noteEs: "La 'p' NO se pronuncia" },
          { text: "please?", phonetic: "/pliːz/", stress: false },
        ],
        clozePrompt: {
          before: "Could I get a",
          missing: "receipt",
          after: ", please?",
          options: ["receipt", "recipe", "ticket"],
          explanationEs: "'Receipt' es el comprobante de compra; 'recipe' significa receta de cocina.",
        },
      },
    ],
  },

  // ======================== LEVEL A2 (MES 2 & MES 3) ========================
  {
    id: "a2-s1-city",
    sectionCode: "Sección 2.1",
    titleEs: "Transporte, traslados y orientación",
    subtitleEs: "Confirma andenes, calcula tiempos a pie y resuelve imprevistos al moverte.",
    level: "A2",
    monthNumber: 2,
    durationMin: 4,
    imageUrl: "/src/assets/images/scene_city_travel_1795774711122.jpg",
    imageAlt: "Estación de tránsito urbano moderna y cruce peatonal a la luz de la mañana",
    phrases: [
      {
        id: "ct-1",
        lessonId: "a2-s1-city",
        level: "A2",
        category: "Ciudad y transporte",
        english: "Excuse me, is this the right platform for downtown?",
        spanish: "Disculpa, ¿este es el andén correcto hacia el centro?",
        ipa: "/ɪkˈskjuːz mi ɪz ðɪs ðə raɪt ˈplætfɔːrm fɔːr ˈdaʊntaʊn/",
        spanishApprox: "ik-skiús mi, is dis da rait plát-form for dáun-taun",
        linkingTipEs:
          "En 'Excuse me', el acento cae fuerte en 'skyús'. No añadas una 'e' al inicio de 'platform'.",
        contextEs:
          "Útil en estaciones de tren o metro cuando necesitas confirmar el sentido antes de subir.",
        words: [
          { text: "Excuse", phonetic: "/ɪkˈskjuːz/", stress: true },
          { text: "me,", phonetic: "/mi/", stress: false },
          { text: "is", phonetic: "/ɪz/", stress: false },
          { text: "this", phonetic: "/ðɪs/", stress: false, noteEs: "Vocal corta /ɪ/" },
          { text: "the", phonetic: "/ðə/", stress: false },
          { text: "right", phonetic: "/raɪt/", stress: true, noteEs: "La 'gh' es muda" },
          { text: "platform", phonetic: "/ˈplætfɔːrm/", stress: true },
          { text: "for", phonetic: "/fər/", stress: false },
          { text: "downtown?", phonetic: "/ˈdaʊntaʊn/", stress: true },
        ],
        clozePrompt: {
          before: "Excuse me, is this the",
          missing: "right",
          after: "platform for downtown?",
          options: ["right", "true", "good"],
          explanationEs: "Para preguntar si es el andén o autobús correcto se usa siempre 'the right...'.",
        },
      },
      {
        id: "ct-2",
        lessonId: "a2-s1-city",
        level: "A2",
        category: "Ciudad y transporte",
        english: "How long does it take on foot?",
        spanish: "¿Cuánto tiempo se tarda caminando?",
        ipa: "/haʊ lɔːŋ dʌz ɪt teɪk ɑːn fʊt/",
        spanishApprox: "jau long das it teik on fut",
        linkingTipEs:
          "Enlaza 'does it' como 'da-sit' y termina 'foot' con vocal corta /ʊ/.",
        contextEs:
          "Pregunta práctica para decidir si caminar o tomar transporte.",
        words: [
          { text: "How", phonetic: "/haʊ/", stress: true },
          { text: "long", phonetic: "/lɔːŋ/", stress: true },
          { text: "does", phonetic: "/dʌz/", stress: false },
          { text: "it", phonetic: "/ɪt/", stress: false },
          { text: "take", phonetic: "/teɪk/", stress: true },
          { text: "on", phonetic: "/ɑːn/", stress: false },
          { text: "foot?", phonetic: "/fʊt/", stress: true, noteEs: "Siempre singular: on foot" },
        ],
        clozePrompt: {
          before: "How long does it take",
          missing: "on foot",
          after: "?",
          options: ["on foot", "by feet", "in walk"],
          explanationEs: "La expresión idiomática para 'caminando / a pie' es siempre 'on foot'.",
        },
      },
      {
        id: "ct-3",
        lessonId: "a2-s1-city",
        level: "A2",
        category: "Ciudad y transporte",
        english: "I think I missed my stop.",
        spanish: "Creo que me pasé de mi parada.",
        ipa: "/aɪ θɪŋk aɪ mɪst maɪ stɑːp/",
        spanishApprox: "ai zink ai mist mai stop",
        linkingTipEs:
          "La terminación '-ed' de 'missed' suena como una /t/ seca (/mɪst/), y 'stop' empieza directo en /s/.",
        contextEs:
          "Frase concisa para pedir indicaciones cuando te pasas una estación.",
        words: [
          { text: "I", phonetic: "/aɪ/", stress: false },
          { text: "think", phonetic: "/θɪŋk/", stress: true, noteEs: "'th' soplada" },
          { text: "I", phonetic: "/aɪ/", stress: false },
          { text: "missed", phonetic: "/mɪst/", stress: true, noteEs: "-ed suena como /t/" },
          { text: "my", phonetic: "/maɪ/", stress: false },
          { text: "stop.", phonetic: "/stɑːp/", stress: true, noteEs: "Sin 'e' inicial: sss-top" },
        ],
        clozePrompt: {
          before: "I think I",
          missing: "missed",
          after: "my stop.",
          options: ["missed", "lost", "passed"],
          explanationEs: "Para paradas, trenes o vuelos perdidos se usa el verbo 'miss', nunca 'lose'.",
        },
      },
    ],
  },
  {
    id: "a2-s2-office",
    sectionCode: "Sección 2.2",
    titleEs: "Rutina laboral y coordinación diaria",
    subtitleEs: "Inicia llamadas con soltura, avisa demoras con tacto y confirma pendientes.",
    level: "A2",
    monthNumber: 2,
    durationMin: 4,
    imageUrl: "/src/assets/images/scene_office_chat_1795774710590.jpg",
    imageAlt: "Escritorio moderno iluminado con cuaderno y taza de café junto a ventana",
    phrases: [
      {
        id: "os-1",
        lessonId: "a2-s2-office",
        level: "A2",
        category: "Trabajo diario",
        english: "How's your week going so far?",
        spanish: "¿Cómo va tu semana hasta ahora?",
        ipa: "/haʊz jʊr wiːk ˈɡoʊɪŋ soʊ fɑːr/",
        spanishApprox: "jaus yur uik góu-in sou far",
        linkingTipEs:
          "Une 'How's' con 'your' suavemente y mantén un tono amigable al final de 'so far?'.",
        contextEs:
          "Cortesía profesional natural al comienzo de cualquier videollamada.",
        words: [
          { text: "How's", phonetic: "/haʊz/", stress: false, noteEs: "Contracción de How is" },
          { text: "your", phonetic: "/jʊr/", stress: false },
          { text: "week", phonetic: "/wiːk/", stress: true, noteEs: "Vocal larga /iː/" },
          { text: "going", phonetic: "/ˈɡoʊɪŋ/", stress: true },
          { text: "so", phonetic: "/soʊ/", stress: false },
          { text: "far?", phonetic: "/fɑːr/", stress: true, noteEs: "Significa 'hasta ahora'" },
        ],
        clozePrompt: {
          before: "How's your week going",
          missing: "so far",
          after: "?",
          options: ["so far", "until now", "since today"],
          explanationEs: "'So far' es la forma natural cotidiana para decir 'hasta ahora / por el momento'.",
        },
      },
      {
        id: "os-2",
        lessonId: "a2-s2-office",
        level: "A2",
        category: "Trabajo diario",
        english: "I'm running a little behind schedule.",
        spanish: "Voy un poco retrasado con el horario.",
        ipa: "/aɪm ˈrʌnɪŋ ə ˈlɪɾəl bɪˈhaɪnd ˈskɛdʒuːl/",
        spanishApprox: "aim rá-nin a lí-rol bi-jaind ské-dyul",
        linkingTipEs:
          "Une 'running a' como 'rá-ni-na' y suaviza 'little' con flap-T ('lí-rol').",
        contextEs:
          "Sonará mucho más profesional que decir 'I am late' cuando una entrega o reunión se retrasa.",
        words: [
          { text: "I'm", phonetic: "/aɪm/", stress: false },
          { text: "running", phonetic: "/ˈrʌnɪŋ/", stress: true },
          { text: "a", phonetic: "/ə/", stress: false },
          { text: "little", phonetic: "/ˈlɪɾəl/", stress: true, noteEs: "Flap T suave entre vocales" },
          { text: "behind", phonetic: "/bɪˈhaɪnd/", stress: true },
          { text: "schedule.", phonetic: "/ˈskɛdʒuːl/", stress: true, noteEs: "Empieza directo en /sk/" },
        ],
        clozePrompt: {
          before: "I'm running a little",
          missing: "behind",
          after: "schedule.",
          options: ["behind", "after", "under"],
          explanationEs: "'Running behind schedule' es la expresión estándar para avisar un retraso de agenda.",
        },
      },
      {
        id: "os-3",
        lessonId: "a2-s2-office",
        level: "A2",
        category: "Trabajo diario",
        english: "Let me double-check and get back to you.",
        spanish: "Déjame confirmarlo y te escribo de vuelta.",
        ipa: "/lɛt mi ˈdʌbəl tʃɛk ən ɡɛt bæk tə juː/",
        spanishApprox: "let-mi dá-bol chek an guet bak tu yu",
        linkingTipEs:
          "En conversación rápida, 'Let me' suena casi 'lem-mi' y 'get back to' enlaza sin pausas.",
        contextEs:
          "Ideal cuando te preguntan un dato en vivo y prefieres verificarlo antes de responder.",
        words: [
          { text: "Let", phonetic: "/lɛt/", stress: false },
          { text: "me", phonetic: "/mi/", stress: false },
          { text: "double-check", phonetic: "/ˈdʌbəl tʃɛk/", stress: true },
          { text: "and", phonetic: "/ən/", stress: false },
          { text: "get", phonetic: "/ɡɛt/", stress: true },
          { text: "back", phonetic: "/bæk/", stress: true },
          { text: "to", phonetic: "/tə/", stress: false },
          { text: "you.", phonetic: "/juː/", stress: false },
        ],
        clozePrompt: {
          before: "Let me double-check and",
          missing: "get back",
          after: "to you.",
          options: ["get back", "return", "answer back"],
          explanationEs: "'Get back to someone' significa volver a contactar a alguien con una respuesta.",
        },
      },
    ],
  },
  {
    id: "a2-s3-stories",
    sectionCode: "Sección 2.3",
    titleEs: "Anécdotas diarias, pasado y planes",
    subtitleEs: "Cuenta qué hiciste ayer, entiende enlaces reales y habla de tus próximos días.",
    level: "A2",
    monthNumber: 3,
    durationMin: 4,
    imageUrl: "/src/assets/images/scene_coffee_shop_1795774709980.jpg",
    imageAlt: "Mesa de cafetería para charlas cotidianas sobre planes y anécdotas",
    phrases: [
      {
        id: "a2st-1",
        lessonId: "a2-s3-stories",
        level: "A2",
        category: "Relatos y planes",
        english: "Yesterday I ended up working late.",
        spanish: "Ayer terminé trabajando hasta tarde.",
        ipa: "/ˈjɛstərdeɪ aɪ ˈɛndɪd ʌp ˈwɜːrkɪŋ leɪt/",
        spanishApprox: "yés-ter-dei ai én-ded ap uór-kin leit",
        linkingTipEs:
          "Enlaza 'ended up' como 'én-de-dap' y mantén 'working' con /ɜːr/ sin 'o' española.",
        contextEs:
          "'End up + -ing' es una joya del inglés adulto diario para contar cómo terminó una situación.",
        words: [
          { text: "Yesterday", phonetic: "/ˈjɛstərdeɪ/", stress: true },
          { text: "I", phonetic: "/aɪ/", stress: false },
          { text: "ended", phonetic: "/ˈɛndɪd/", stress: true, noteEs: "Terminación /-ɪd/ clara" },
          { text: "up", phonetic: "/ʌp/", stress: true },
          { text: "working", phonetic: "/ˈwɜːrkɪŋ/", stress: true },
          { text: "late.", phonetic: "/leɪt/", stress: true },
        ],
        clozePrompt: {
          before: "Yesterday I",
          missing: "ended up",
          after: "working late.",
          options: ["ended up", "finished to", "closed in"],
          explanationEs: "'Ended up + verbo en -ing' significa 'terminé / acabé haciendo algo' de forma imprevista.",
        },
      },
      {
        id: "a2st-2",
        lessonId: "a2-s3-stories",
        level: "A2",
        category: "Relatos y planes",
        english: "I'm going to take it easy this weekend.",
        spanish: "Voy a tomármelo con calma este fin de semana.",
        ipa: "/aɪm ˈɡoʊɪŋ tə teɪk ɪt ˈiːzi ðɪs ˈwiːkɛnd/",
        spanishApprox: "aim gó-na teik it í-zi dis uí-kend",
        linkingTipEs:
          "En conversación real 'going to' suele reducirse a 'gonna' (/ˈɡʌnə/) y 'take it' enlaza como 'tei-kit'.",
        contextEs:
          "Frase súper natural cuando alguien te pregunta 'Any plans for the weekend?'.",
        words: [
          { text: "I'm", phonetic: "/aɪm/", stress: false },
          { text: "going", phonetic: "/ˈɡoʊɪŋ/", stress: false, noteEs: "En habla fluida: gonna" },
          { text: "to", phonetic: "/tə/", stress: false },
          { text: "take", phonetic: "/teɪk/", stress: true },
          { text: "it", phonetic: "/ɪt/", stress: false },
          { text: "easy", phonetic: "/ˈiːzi/", stress: true, noteEs: "Z vibrante en el centro" },
          { text: "this", phonetic: "/ðɪs/", stress: false },
          { text: "weekend.", phonetic: "/ˈwiːkɛnd/", stress: true },
        ],
        clozePrompt: {
          before: "I'm going to",
          missing: "take it easy",
          after: "this weekend.",
          options: ["take it easy", "make it calm", "have it slow"],
          explanationEs: "'Take it easy' es la expresión cotidiana por excelencia para decir 'descansar / ir sin prisas'.",
        },
      },
      {
        id: "a2st-3",
        lessonId: "a2-s3-stories",
        level: "A2",
        category: "Relatos y planes",
        english: "Did you catch the message I sent earlier?",
        spanish: "¿Llegaste a ver el mensaje que envié antes?",
        ipa: "/dɪd juː kætʃ ðə ˈmɛsɪdʒ aɪ sɛnt ˈɜːrliər/",
        spanishApprox: "di-dyu kach da mé-sich ai sent ér-lier",
        linkingTipEs:
          "En habla rápida 'Did you' se fusiona casi en 'di-dya' (/ˈdɪdʒə/). Entrénalo para reconocerlo al oírlo.",
        contextEs:
          "Pregunta cotidiana muy común por teléfono o al cruzarte con alguien en la oficina.",
        words: [
          { text: "Did", phonetic: "/dɪd/", stress: false },
          { text: "you", phonetic: "/jə/", stress: false, noteEs: "Se funde con 'Did': di-dya" },
          { text: "catch", phonetic: "/kætʃ/", stress: true },
          { text: "the", phonetic: "/ðə/", stress: false },
          { text: "message", phonetic: "/ˈmɛsɪdʒ/", stress: true },
          { text: "I", phonetic: "/aɪ/", stress: false },
          { text: "sent", phonetic: "/sɛnt/", stress: true },
          { text: "earlier?", phonetic: "/ˈɜːrliər/", stress: true },
        ],
        clozePrompt: {
          before: "Did you",
          missing: "catch",
          after: "the message I sent earlier?",
          options: ["catch", "grab", "take"],
          explanationEs: "En conversación natural, 'Did you catch...' significa '¿Alcanzaste a ver / oír...?'",
        },
      },
    ],
  },

  // ======================== LEVEL B1 (MES 4) ========================
  {
    id: "b1-s1-meetings",
    sectionCode: "Sección 3.1",
    titleEs: "Reuniones, opiniones y desacuerdo educado",
    subtitleEs: "Aporta tu punto de vista, pide aclaraciones y discrepa sin sonar brusco.",
    level: "B1",
    monthNumber: 4,
    durationMin: 5,
    imageUrl: "/src/assets/images/scene_office_chat_1795774710590.jpg",
    imageAlt: "Espacio de trabajo adulto luminoso para reuniones y coordinación",
    phrases: [
      {
        id: "b1m-1",
        lessonId: "b1-s1-meetings",
        level: "B1",
        category: "Reuniones y criterio",
        english: "Just to make sure we're on the same page...",
        spanish: "Solo para asegurarnos de que estamos alineados...",
        ipa: "/dʒʌst tə meɪk ʃʊr wɪr ɑːn ðə seɪm peɪdʒ/",
        spanishApprox: "yast tu meik shur uir on da seim peich",
        linkingTipEs:
          "Contrae 'we are' en 'we're' (/wɪr/) y enlaza 'on the' sin detener el aire.",
        contextEs:
          "Excelente transición adulta para resumir acuerdos antes de cerrar una llamada o cambiar de tema.",
        words: [
          { text: "Just", phonetic: "/dʒʌst/", stress: false },
          { text: "to", phonetic: "/tə/", stress: false },
          { text: "make", phonetic: "/meɪk/", stress: true },
          { text: "sure", phonetic: "/ʃʊr/", stress: true, noteEs: "Sonido 'sh' suave" },
          { text: "we're", phonetic: "/wɪr/", stress: false },
          { text: "on", phonetic: "/ɑːn/", stress: false },
          { text: "the", phonetic: "/ðə/", stress: false },
          { text: "same", phonetic: "/seɪm/", stress: true },
          { text: "page...", phonetic: "/peɪdʒ/", stress: true },
        ],
        clozePrompt: {
          before: "Just to make sure we're on the same",
          missing: "page",
          after: "...",
          options: ["page", "line", "side"],
          explanationEs: "'On the same page' es la expresión universal en inglés para decir 'estar de acuerdo / alineados'.",
        },
      },
      {
        id: "b1m-2",
        lessonId: "b1-s1-meetings",
        level: "B1",
        category: "Reuniones y criterio",
        english: "I see your point, though I'd look at it differently.",
        spanish: "Entiendo tu punto, aunque yo lo vería de otra manera.",
        ipa: "/aɪ siː jʊr pɔɪnt ðoʊ aɪd lʊk æt ɪt ˈdɪfrəntli/",
        spanishApprox: "ai si yur point, dou aid luk at it díf-rent-li",
        linkingTipEs:
          "En 'differently' se suelen pronunciar solo 3 sílabas ('dif-rent-li'), no 4.",
        contextEs:
          "Forma diplomática y firme de expresar un desacuerdo constructivo en entornos adultos.",
        words: [
          { text: "I", phonetic: "/aɪ/", stress: false },
          { text: "see", phonetic: "/siː/", stress: true },
          { text: "your", phonetic: "/jʊr/", stress: false },
          { text: "point,", phonetic: "/pɔɪnt/", stress: true },
          { text: "though", phonetic: "/ðoʊ/", stress: false, noteEs: "'gh' muda; suena 'dou'" },
          { text: "I'd", phonetic: "/aɪd/", stress: false, noteEs: "Contracción de I would" },
          { text: "look", phonetic: "/lʊk/", stress: true },
          { text: "at", phonetic: "/æt/", stress: false },
          { text: "it", phonetic: "/ɪt/", stress: false },
          { text: "differently.", phonetic: "/ˈdɪfrəntli/", stress: true },
        ],
        clozePrompt: {
          before: "I see your point,",
          missing: "though",
          after: "I'd look at it differently.",
          options: ["though", "despite", "unless"],
          explanationEs: "'Though' al inicio de la segunda cláusula introduce un matiz diplomático ('aunque').",
        },
      },
      {
        id: "b1m-3",
        lessonId: "b1-s1-meetings",
        level: "B1",
        category: "Reuniones y criterio",
        english: "Would you mind walking me through that again?",
        spanish: "¿Te importaría explicarme esa parte paso a paso otra vez?",
        ipa: "/wʊd juː maɪnd ˈwɔːkɪŋ mi θruː ðæt əˈɡɛn/",
        spanishApprox: "wud-yu maind wó-kin mi zru dat a-guén",
        linkingTipEs:
          "En 'walking', la 'l' es muda (/ˈwɔːkɪŋ/). Enlaza 'through that' con fluidez.",
        contextEs:
          "Mucho más natural y seguro que decir 'Repeat please' en una reunión profesional.",
        words: [
          { text: "Would", phonetic: "/wʊd/", stress: false, noteEs: "'l' muda" },
          { text: "you", phonetic: "/jə/", stress: false },
          { text: "mind", phonetic: "/maɪnd/", stress: true },
          { text: "walking", phonetic: "/ˈwɔːkɪŋ/", stress: true, noteEs: "Significa explicar paso a paso" },
          { text: "me", phonetic: "/mi/", stress: false },
          { text: "through", phonetic: "/θruː/", stress: true, noteEs: "'th' soplada + 'r'" },
          { text: "that", phonetic: "/ðæt/", stress: false },
          { text: "again?", phonetic: "/əˈɡɛn/", stress: true },
        ],
        clozePrompt: {
          before: "Would you mind",
          missing: "walking",
          after: "me through that again?",
          options: ["walking", "taking", "showing"],
          explanationEs: "'Walk someone through something' significa guiar o explicar algo con detalle.",
        },
      },
    ],
  },
  {
    id: "b1-s2-services",
    sectionCode: "Sección 3.2",
    titleEs: "Citas, reclamos y gestiones por teléfono",
    subtitleEs: "Reprograma citas, explica un problema de servicio y pide soluciones concretas.",
    level: "B1",
    monthNumber: 4,
    durationMin: 4,
    imageUrl: "/src/assets/images/scene_city_travel_1795774711122.jpg",
    imageAlt: "Escena urbana cotidiana de desplazamientos y gestiones personales",
    phrases: [
      {
        id: "b1s-1",
        lessonId: "b1-s2-services",
        level: "B1",
        category: "Gestiones y reclamos",
        english: "I need to reschedule my appointment for next week.",
        spanish: "Necesito reprogramar mi cita para la próxima semana.",
        ipa: "/aɪ niːd tə riːˈskɛdʒuːl maɪ əˈpɔɪntmənt fɔːr nɛkst wiːk/",
        spanishApprox: "ai nid tu ri-ské-dyul mai a-póint-ment for nekst uik",
        linkingTipEs:
          "Acentúa 'sche' en 'reschedule' (/riːˈskɛdʒuːl/) y marca suavemente la 't' final de 'appointment'.",
        contextEs:
          "Útil para citas médicas, bancos, reservas o reuniones de clientes.",
        words: [
          { text: "I", phonetic: "/aɪ/", stress: false },
          { text: "need", phonetic: "/niːd/", stress: true },
          { text: "to", phonetic: "/tə/", stress: false },
          { text: "reschedule", phonetic: "/riːˈskɛdʒuːl/", stress: true },
          { text: "my", phonetic: "/maɪ/", stress: false },
          { text: "appointment", phonetic: "/əˈpɔɪntmənt/", stress: true },
          { text: "for", phonetic: "/fər/", stress: false },
          { text: "next", phonetic: "/nɛkst/", stress: true },
          { text: "week.", phonetic: "/wiːk/", stress: true },
        ],
        clozePrompt: {
          before: "I need to",
          missing: "reschedule",
          after: "my appointment for next week.",
          options: ["reschedule", "reprogram", "remake"],
          explanationEs: "En inglés nunca se dice 'reprogram' para citas; el verbo correcto es 'reschedule'.",
        },
      },
      {
        id: "b1s-2",
        lessonId: "b1-s2-services",
        level: "B1",
        category: "Gestiones y reclamos",
        english: "There seems to be a mix-up with my reservation.",
        spanish: "Parece que hubo una confusión con mi reserva.",
        ipa: "/ðɛr siːmz tə bi ə ˈmɪksʌp wɪð maɪ ˌrɛzərˈveɪʃən/",
        spanishApprox: "der sims tu bi a mík-sap uid mai re-ser-véi-shon",
        linkingTipEs:
          "Enlaza 'mix-up' como una sola palabra ('mík-sap') con acento en 'mix'.",
        contextEs:
          "Fórmula firme pero calmada para resolver errores en hoteles, aerolíneas o facturas sin sonar agresivo.",
        words: [
          { text: "There", phonetic: "/ðɛr/", stress: false },
          { text: "seems", phonetic: "/siːmz/", stress: true },
          { text: "to", phonetic: "/tə/", stress: false },
          { text: "be", phonetic: "/bi/", stress: false },
          { text: "a", phonetic: "/ə/", stress: false },
          { text: "mix-up", phonetic: "/ˈmɪksʌp/", stress: true, noteEs: "Sustantivo: confusión o error" },
          { text: "with", phonetic: "/wɪð/", stress: false },
          { text: "my", phonetic: "/maɪ/", stress: false },
          { text: "reservation.", phonetic: "/ˌrɛzərˈveɪʃən/", stress: true },
        ],
        clozePrompt: {
          before: "There seems to be a",
          missing: "mix-up",
          after: "with my reservation.",
          options: ["mix-up", "confusion", "trouble"],
          explanationEs: "'A mix-up' es el término más natural en inglés adulto para un error administrativo o de reserva.",
        },
      },
      {
        id: "b1s-3",
        lessonId: "b1-s2-services",
        level: "B1",
        category: "Gestiones y reclamos",
        english: "Could you clarify what's covered under this plan?",
        spanish: "¿Podrías aclararme qué cubre este plan?",
        ipa: "/kʊd juː ˈklærɪfaɪ wʌts ˈkʌvərd ˈʌndər ðɪs plæn/",
        spanishApprox: "cu-dyu klá-ri-fai uats ká-verd án-der dis plan",
        linkingTipEs:
          "En 'covered', la terminación '-ed' es suave (/d/), sin añadir una sílaba extra.",
        contextEs:
          "Muy útil al contratar seguros, telefonía, garantías o servicios médicos.",
        words: [
          { text: "Could", phonetic: "/kʊd/", stress: false },
          { text: "you", phonetic: "/jə/", stress: false },
          { text: "clarify", phonetic: "/ˈklærɪfaɪ/", stress: true },
          { text: "what's", phonetic: "/wʌts/", stress: true },
          { text: "covered", phonetic: "/ˈkʌvərd/", stress: true, noteEs: "2 sílabas: ká-verd" },
          { text: "under", phonetic: "/ˈʌndər/", stress: false },
          { text: "this", phonetic: "/ðɪs/", stress: false },
          { text: "plan?", phonetic: "/plæn/", stress: true },
        ],
        clozePrompt: {
          before: "Could you clarify what's",
          missing: "covered",
          after: "under this plan?",
          options: ["covered", "included in", "put inside"],
          explanationEs: "Para garantías, pólizas y planes, 'covered under' es la estructura precisa.",
        },
      },
    ],
  },

  // ======================== LEVEL B2 (MES 5 & MES 6) ========================
  {
    id: "b2-s1-nuance",
    sectionCode: "Sección 4.1",
    titleEs: "Matices, tacto y lenguaje indirecto",
    subtitleEs: "Suaviza peticiones complejas, negocia plazos y suena seguro sin rigidez.",
    level: "B2",
    monthNumber: 5,
    durationMin: 5,
    imageUrl: "/src/assets/images/scene_grocery_errands_1795774711742.jpg",
    imageAlt: "Conversación cotidiana natural de adultos en entorno local",
    phrases: [
      {
        id: "b2n-1",
        lessonId: "b2-s1-nuance",
        level: "B2",
        category: "Matices y tacto",
        english: "I'd rather hold off on that until we hear back.",
        spanish: "Preferiría esperar con eso hasta que nos respondan.",
        ipa: "/aɪd ˈræðər hoʊld ɔːf ɑːn ðæt ənˈtɪl wi hɪr bæk/",
        spanishApprox: "aid rá-der jould of on dat an-tíl ui jir bak",
        linkingTipEs:
          "Enlaza 'hold off on' como 'joul-do-fon' manteniendo el acento en 'hold' y 'off'.",
        contextEs:
          "'Hold off on' es un phrasal verb elegante para posponer una decisión sin cerrar puertas.",
        words: [
          { text: "I'd", phonetic: "/aɪd/", stress: false },
          { text: "rather", phonetic: "/ˈræðər/", stress: true },
          { text: "hold", phonetic: "/hoʊld/", stress: true },
          { text: "off", phonetic: "/ɔːf/", stress: true },
          { text: "on", phonetic: "/ɑːn/", stress: false },
          { text: "that", phonetic: "/ðæt/", stress: false },
          { text: "until", phonetic: "/ənˈtɪl/", stress: false },
          { text: "we", phonetic: "/wi/", stress: false },
          { text: "hear", phonetic: "/hɪr/", stress: true },
          { text: "back.", phonetic: "/bæk/", stress: true },
        ],
        clozePrompt: {
          before: "I'd rather",
          missing: "hold off",
          after: "on that until we hear back.",
          options: ["hold off", "stop out", "wait down"],
          explanationEs: "'Hold off on something' significa posponer o esperar antes de actuar.",
        },
      },
      {
        id: "b2n-2",
        lessonId: "b2-s1-nuance",
        level: "B2",
        category: "Matices y tacto",
        english: "To be fair, we didn't factor in the extra time.",
        spanish: "Siendo justos, no contemplamos el tiempo adicional.",
        ipa: "/tə bi fɛr wi ˈdɪdənt ˈfæktər ɪn ði ˈɛkstrə taɪm/",
        spanishApprox: "tu bi fer, ui dí-dnt fák-tor in di éks-tra taim",
        linkingTipEs:
          "En 'didn't', la segunda 'd' se suaviza antes de 'factor'. Enlaza 'factor in' directo.",
        contextEs:
          "'To be fair' y 'factor in' aportan equilibrio y precisión en conversaciones de análisis.",
        words: [
          { text: "To", phonetic: "/tə/", stress: false },
          { text: "be", phonetic: "/bi/", stress: false },
          { text: "fair,", phonetic: "/fɛr/", stress: true },
          { text: "we", phonetic: "/wi/", stress: false },
          { text: "didn't", phonetic: "/ˈdɪdənt/", stress: true },
          { text: "factor", phonetic: "/ˈfæktər/", stress: true },
          { text: "in", phonetic: "/ɪn/", stress: false },
          { text: "the", phonetic: "/ði/", stress: false, noteEs: "Suena 'di' ante vocal" },
          { text: "extra", phonetic: "/ˈɛkstrə/", stress: true },
          { text: "time.", phonetic: "/taɪm/", stress: true },
        ],
        clozePrompt: {
          before: "To be fair, we didn't",
          missing: "factor in",
          after: "the extra time.",
          options: ["factor in", "calculate inside", "count over"],
          explanationEs: "'Factor in' significa incluir una variable al planificar o estimar.",
        },
      },
    ],
  },
  {
    id: "b2-s2-negotiation",
    sectionCode: "Sección 4.2",
    titleEs: "Negociación, acuerdos y liderazgo",
    subtitleEs: "Propón alternativas viables, resume compromisos y cierra acuerdos con autoridad.",
    level: "B2",
    monthNumber: 6,
    durationMin: 5,
    imageUrl: "/src/assets/images/scene_office_chat_1795774710590.jpg",
    imageAlt: "Mesa de estudio profesional con luz natural para preparación de acuerdos",
    phrases: [
      {
        id: "b2g-1",
        lessonId: "b2-s2-negotiation",
        level: "B2",
        category: "Negociación y acuerdos",
        english: "Is there any wiggle room on the timeline?",
        spanish: "¿Hay algo de margen de maniobra con el plazo?",
        ipa: "/ɪz ðɛr ˈɛni ˈwɪɡəl ruːm ɑːn ðə ˈtaɪmlaɪn/",
        spanishApprox: "is der é-ni uí-gol rum on da táim-lain",
        linkingTipEs:
          "Pronuncia 'wiggle' con vocal corta /ɪ/ y labios relajados, nunca 'uii-gol'.",
        contextEs:
          "'Wiggle room' es una expresión muy usada por adultos nativos al negociar presupuestos o fechas.",
        words: [
          { text: "Is", phonetic: "/ɪz/", stress: false },
          { text: "there", phonetic: "/ðɛr/", stress: false },
          { text: "any", phonetic: "/ˈɛni/", stress: true },
          { text: "wiggle", phonetic: "/ˈwɪɡəl/", stress: true, noteEs: "Margen o flexibilidad" },
          { text: "room", phonetic: "/ruːm/", stress: true },
          { text: "on", phonetic: "/ɑːn/", stress: false },
          { text: "the", phonetic: "/ðə/", stress: false },
          { text: "timeline?", phonetic: "/ˈtaɪmlaɪn/", stress: true },
        ],
        clozePrompt: {
          before: "Is there any",
          missing: "wiggle room",
          after: "on the timeline?",
          options: ["wiggle room", "moving space", "soft margin"],
          explanationEs: "'Wiggle room' significa flexibilidad práctica para negociar un límite.",
        },
      },
      {
        id: "b2g-2",
        lessonId: "b2-s2-negotiation",
        level: "B2",
        category: "Negociación y acuerdos",
        english: "Let's wrap this up and lock in the next steps.",
        spanish: "Cerremos esto y dejemos fijados los próximos pasos.",
        ipa: "/lɛts ræp ðɪs ʌp ən lɑːk ɪn ðə nɛkst stɛps/",
        spanishApprox: "lets rap dis ap an lok in da nekst steps",
        linkingTipEs:
          "En 'wrap', la 'w' es muda (/ræp/). Enlaza 'wrap this up' en un ritmo continuo.",
        contextEs:
          "Cierre ejecutivo limpio para concluir una reunión con claridad de acción.",
        words: [
          { text: "Let's", phonetic: "/lɛts/", stress: false },
          { text: "wrap", phonetic: "/ræp/", stress: true, noteEs: "La 'w' NO se pronuncia" },
          { text: "this", phonetic: "/ðɪs/", stress: false },
          { text: "up", phonetic: "/ʌp/", stress: true },
          { text: "and", phonetic: "/ən/", stress: false },
          { text: "lock", phonetic: "/lɑːk/", stress: true },
          { text: "in", phonetic: "/ɪn/", stress: false },
          { text: "the", phonetic: "/ðə/", stress: false },
          { text: "next", phonetic: "/nɛkst/", stress: true },
          { text: "steps.", phonetic: "/stɛps/", stress: true },
        ],
        clozePrompt: {
          before: "Let's",
          missing: "wrap this up",
          after: "and lock in the next steps.",
          options: ["wrap this up", "close this down", "finish this out"],
          explanationEs: "'Wrap up' significa concluir ordenadamente una reunión o conversación.",
        },
      },
    ],
  },
];

export const LESSON_MODULES: LessonModule[] = BASE_LESSON_MODULES.map((mod) => ({
  ...mod,
  durationMin: DAILY_SESSION_MINUTES,
  phrases: [...mod.phrases, ...(EXTRA_PHRASES_BY_LESSON[mod.id] ?? [])],
}));

export const ALL_PHRASES: PhraseItem[] = LESSON_MODULES.flatMap((m) => m.phrases);

export function getDailySixMonthSession(
  month: 1 | 2 | 3 | 4 | 5 | 6,
  dateKey: string
): {
  milestone: SixMonthMilestone;
  activeSection: LessonModule;
  phrases: PhraseItem[];
  listeningChallenge: {
    phrase: PhraseItem;
    optionsEs: string[];
  };
  dayInMonth: number;
  overallDay: number;
} {
  const milestone =
    SIX_MONTH_PLAN.find((m) => m.month === month) ?? SIX_MONTH_PLAN[0];

  const monthModules = LESSON_MODULES.filter((m) => m.monthNumber === month);
  const monthPool =
    monthModules.length > 0
      ? monthModules.flatMap((m) => m.phrases)
      : ALL_PHRASES;

  const levelPool = LESSON_MODULES.filter(
    (m) => m.level === milestone.level
  ).flatMap((m) => m.phrases);

  const combinedPool = Array.from(
    new Map([...monthPool, ...levelPool, ...ALL_PHRASES].map((p) => [p.id, p])).values()
  );

  let seed = 0;
  for (let i = 0; i < dateKey.length; i++) {
    seed = (seed * 31 + dateKey.charCodeAt(i)) % 10000;
  }

  const dayOfMonth = Math.min(30, Math.max(1, new Date().getDate()));
  const overallDay = (month - 1) * 30 + dayOfMonth;

  const activeSection =
    monthModules.length > 0
      ? monthModules[(dayOfMonth - 1) % monthModules.length]
      : LESSON_MODULES[0];

  const count = Math.min(DAILY_PHRASES_COUNT, combinedPool.length);
  const phrases: PhraseItem[] = [];
  const startPool = monthPool.length >= count ? monthPool : combinedPool;
  for (let i = 0; i < count; i++) {
    phrases.push(startPool[(seed + i) % startPool.length]);
  }

  const listenPhrase = phrases[0] ?? ALL_PHRASES[0];
  const distractors = ALL_PHRASES.filter(
    (p) => p.id !== listenPhrase.id
  )
    .slice(
      seed % Math.max(1, ALL_PHRASES.length - 3),
      (seed % Math.max(1, ALL_PHRASES.length - 3)) + 2
    )
    .map((p) => p.spanish);

  const rawOptions = [listenPhrase.spanish, ...distractors];
  const optionsEs = [...rawOptions].sort(
    (a, b) => ((a.length + seed) % 7) - ((b.length + seed) % 7)
  );

  return {
    milestone,
    activeSection,
    phrases,
    listeningChallenge: {
      phrase: listenPhrase,
      optionsEs,
    },
    dayInMonth: dayOfMonth,
    overallDay,
  };
}

export const SOUND_DRILLS: SoundDrill[] = [
  {
    id: "th-voiceless",
    symbol: "/θ/",
    titleEs: "La 'TH' suave sin vibración",
    contrastEs: "Evita pronunciarla como /t/, /d/ o /s/. Debe salir aire continuo.",
    mouthGuideEs:
      "Coloca la punta de la lengua suavemente entre los dientes superiores e inferiores y sopla sin hacer vibrar la garganta.",
    examples: [
      { word: "think", ipa: "/θɪŋk/", meaningEs: "pensar" },
      { word: "thanks", ipa: "/θæŋks/", meaningEs: "gracias" },
      { word: "anything", ipa: "/ˈɛniθɪŋ/", meaningEs: "cualquier cosa" },
    ],
    practicePhrase: "I think I need three things, thanks!",
  },
  {
    id: "flap-t",
    symbol: "/ɾ/",
    titleEs: "La 'T' suave americana (Flap T)",
    contrastEs: "Suena como nuestra 'r' suave en 'cara', nunca como una 't' dura.",
    mouthGuideEs:
      "Cuando una 't' o 'tt' queda entre dos vocales (como en 'water' o 'little'), toca el paladar muy rápido una sola vez.",
    examples: [
      { word: "water", ipa: "/ˈwɔːɾər/", meaningEs: "agua" },
      { word: "little", ipa: "/ˈlɪɾəl/", meaningEs: "poco / pequeño" },
      { word: "latte", ipa: "/ˈlɑːɾeɪ/", meaningEs: "café con leche" },
    ],
    practicePhrase: "A little bottle of water, please.",
  },
  {
    id: "s-cluster",
    symbol: "/s+C/",
    titleEs: "S inicial sin 'e' delante",
    contrastEs: "Evita decir 'es-top' o 'es-chedule'. Empieza directo con el siseo.",
    mouthGuideEs:
      "Inhala y deja escapar un siseo suave 'sss...' antes de cerrar los labios o lengua para la siguiente consonante.",
    examples: [
      { word: "stop", ipa: "/stɑːp/", meaningEs: "parada / detener" },
      { word: "schedule", ipa: "/ˈskɛdʒuːl/", meaningEs: "horario" },
      { word: "street", ipa: "/striːt/", meaningEs: "calle" },
    ],
    practicePhrase: "This street goes straight to the station.",
  },
  {
    id: "short-i",
    symbol: "/ɪ/ vs /iː/",
    titleEs: "Vocal corta /ɪ/ frente a /iː/",
    contrastEs: "En inglés 'live' y 'leave' cambian de significado según la tensión.",
    mouthGuideEs:
      "Para /ɪ/ (sit, milk, this) relaja por completo los labios, casi entre 'i' y 'e'. Para /iː/ (please, week) estira los labios como en una sonrisa.",
    examples: [
      { word: "milk", ipa: "/mɪlk/", meaningEs: "leche (/ɪ/ relajada)" },
      { word: "week", ipa: "/wiːk/", meaningEs: "semana (/iː/ tensa)" },
      { word: "this", ipa: "/ðɪs/", meaningEs: "esto (/ɪ/ corta)" },
    ],
    practicePhrase: "Please leave this milk for next week.",
  },
  {
    id: "ed-endings",
    symbol: "-ed /t/",
    titleEs: "Terminaciones '-ed' en pasado",
    contrastEs: "La mayoría de los verbos en '-ed' NO añaden una sílaba extra.",
    mouthGuideEs:
      "Después de sonidos sordos como /s/, /k/, /p/ o /ʃ/, la terminación '-ed' se pronuncia simplemente como una /t/ rápida y seca.",
    examples: [
      { word: "missed", ipa: "/mɪst/", meaningEs: "perdí / me pasé" },
      { word: "asked", ipa: "/æskt/", meaningEs: "pregunté" },
      { word: "worked", ipa: "/wɜːrkt/", meaningEs: "trabajé" },
    ],
    practicePhrase: "I worked late and missed my bus.",
  },
];

export const CONVERSATION_SCENARIOS: ConversationScenario[] = [
  {
    id: "barista-chat",
    level: "A1",
    titleEs: "Pedir café de camino al trabajo",
    situationEs:
      "Estás en una cafetería concurrida por la mañana. Pide tu bebida, aclara si es para llevar y responde al barista.",
    partnerRole: "Friendly morning barista at The Oak & Bean",
    partnerName: "Maya (Barista)",
    imageUrl: "/src/assets/images/scene_coffee_shop_1795774709980.jpg",
    openingEn: "Morning! What can I get started for you today?",
    openingEs: "¡Buenos días! ¿Qué te puedo ir preparando hoy?",
    starterHints: [
      "Could I get an iced latte with oat milk, please?",
      "Just a medium black coffee to go, thanks.",
    ],
  },
  {
    id: "colleague-sync",
    level: "A2",
    titleEs: "Charla breve antes de una reunión",
    situationEs:
      "Te conectas con un compañero unos minutos antes de empezar la reunión semanal.",
    partnerRole: "Friendly product team colleague",
    partnerName: "Daniel (Compañero)",
    imageUrl: "/src/assets/images/scene_office_chat_1795774710590.jpg",
    openingEn: "Hey! How's your week going so far? Ready for the sync?",
    openingEs: "¡Hola! ¿Cómo va tu semana hasta ahora? ¿Listo para la reunión?",
    starterHints: [
      "Pretty good, thanks! How about yours?",
      "Busy morning, I'm running a little behind schedule.",
    ],
  },
  {
    id: "hotel-mixup",
    level: "B1",
    titleEs: "Aclarar una reserva en recepción",
    situationEs:
      "Llegas a tu hotel tras un viaje y notas que hay un error en el tipo de habitación reservada.",
    partnerRole: "Polite hotel front-desk manager",
    partnerName: "Claire (Recepción)",
    imageUrl: "/src/assets/images/scene_city_travel_1795774711122.jpg",
    openingEn: "Welcome in! Let me pull up your booking—one moment, please.",
    openingEs: "¡Bienvenido! Déjame revisar tu reserva; un momento, por favor.",
    starterHints: [
      "Thanks. There seems to be a mix-up with my reservation.",
      "Could you clarify what's included in this room rate?",
    ],
  },
  {
    id: "timeline-negotiation",
    level: "B2",
    titleEs: "Negociar un plazo de entrega",
    situationEs:
      "Necesitas acordar una fecha realista con un cliente o responsable de proyecto sin perder firmeza.",
    partnerRole: "Client project stakeholder",
    partnerName: "Arthur (Cliente)",
    imageUrl: "/src/assets/images/scene_office_chat_1795774710590.jpg",
    openingEn: "We were hoping to have the final draft ready by Thursday afternoon. Does that work on your end?",
    openingEs: "Esperábamos tener el borrador final el jueves por la tarde. ¿Te funciona ese plazo?",
    starterHints: [
      "To be fair, we didn't factor in the review round. Is there any wiggle room on the timeline?",
      "I'd rather hold off on confirming until my team checks availability.",
    ],
  },
];
