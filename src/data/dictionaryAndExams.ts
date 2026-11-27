import {
  DictionaryEntry,
  MonthlyExamConfig,
  PhrasalVerbItem,
} from "../types/learning";

export const COMMON_PHRASAL_VERBS: PhrasalVerbItem[] = [
  // Rutina diaria
  {
    id: "pv-wake-up",
    verb: "wake up",
    ipa: "/weɪk ʌp/",
    spanishApprox: "ueik ap",
    meaningEs: "despertarse (abrir los ojos, dejar de dormir)",
    category: "Rutina diaria",
    level: "A1",
    monthNumber: 1,
    separableNoteEs: "Separable cuando despiertas a alguien: wake him up.",
    exampleEn: "I usually wake up at 6:30 before the alarm goes off.",
    exampleEs: "Normalmente me despierto a las 6:30 antes de que suene la alarma.",
  },
  {
    id: "pv-get-up",
    verb: "get up",
    ipa: "/ɡɛt ʌp/",
    spanishApprox: "guet ap",
    meaningEs: "levantarse de la cama",
    category: "Rutina diaria",
    level: "A1",
    monthNumber: 1,
    separableNoteEs: "Inseparable en rutina personal.",
    exampleEn: "It's hard to get up early on rainy Mondays.",
    exampleEs: "Cuesta levantarse temprano los lunes lluviosos.",
  },
  {
    id: "pv-put-on",
    verb: "put on",
    ipa: "/pʊt ɑːn/",
    spanishApprox: "put on",
    meaningEs: "ponerse (ropa, abrigo, gafas) o encender música",
    category: "Rutina diaria",
    level: "A1",
    monthNumber: 1,
    separableNoteEs: "Separable: put your jacket on / put it on.",
    exampleEn: "Put on a sweater, it's getting chilly outside.",
    exampleEs: "Ponte un suéter, está refrescando afuera.",
  },
  {
    id: "pv-take-off",
    verb: "take off",
    ipa: "/teɪk ɔːf/",
    spanishApprox: "teik of",
    meaningEs: "quitarse (ropa/zapatos) o despegar (un avión)",
    category: "Rutina diaria",
    level: "A1",
    monthNumber: 1,
    separableNoteEs: "Separable para ropa: take your shoes off.",
    exampleEn: "Please take off your shoes at the entrance.",
    exampleEs: "Por favor quítate los zapatos en la entrada.",
  },
  {
    id: "pv-turn-on",
    verb: "turn on",
    ipa: "/tɜːrn ɑːn/",
    spanishApprox: "tern on",
    meaningEs: "encender / prender (luz, TV, computadora)",
    category: "Rutina diaria",
    level: "A1",
    monthNumber: 1,
    separableNoteEs: "Separable: turn the lights on / turn it on.",
    exampleEn: "Could you turn on the kitchen light?",
    exampleEs: "¿Podrías encender la luz de la cocina?",
  },
  {
    id: "pv-turn-off",
    verb: "turn off",
    ipa: "/tɜːrn ɔːf/",
    spanishApprox: "tern of",
    meaningEs: "apagar (electrodoméstico, agua, luz)",
    category: "Rutina diaria",
    level: "A1",
    monthNumber: 1,
    separableNoteEs: "Separable: turn off your phone / turn it off.",
    exampleEn: "Don't forget to turn off the stove before leaving.",
    exampleEs: "No olvides apagar la estufa antes de salir.",
  },
  {
    id: "pv-pick-up",
    verb: "pick up",
    ipa: "/pɪk ʌp/",
    spanishApprox: "pik ap",
    meaningEs: "recoger (a alguien o un paquete) / levantar algo",
    category: "Rutina diaria",
    level: "A2",
    monthNumber: 2,
    separableNoteEs: "Separable: pick me up at 6 / pick up the groceries.",
    exampleEn: "I have to pick up my kids from school at four.",
    exampleEs: "Tengo que recoger a mis hijos de la escuela a las cuatro.",
  },
  {
    id: "pv-drop-off",
    verb: "drop off",
    ipa: "/drɑːp ɔːf/",
    spanishApprox: "drop of",
    meaningEs: "dejar a alguien en un lugar / entregar un paquete",
    category: "Rutina diaria",
    level: "A2",
    monthNumber: 2,
    separableNoteEs: "Separable: drop you off near the station.",
    exampleEn: "Can I drop you off on my way to the office?",
    exampleEs: "¿Te puedo dejar de paso camino a la oficina?",
  },
  // Trabajo y gestiones
  {
    id: "pv-figure-out",
    verb: "figure out",
    ipa: "/ˈfɪɡjər aʊt/",
    spanishApprox: "fí-guior aut",
    meaningEs: "descubrir, resolver o entender cómo funciona algo",
    category: "Trabajo y gestiones",
    level: "A2",
    monthNumber: 2,
    separableNoteEs: "Separable: figure it out together.",
    exampleEn: "We still need to figure out how to cut costs this quarter.",
    exampleEs: "Todavía tenemos que resolver cómo reducir costos este trimestre.",
  },
  {
    id: "pv-get-back-to",
    verb: "get back to",
    ipa: "/ɡɛt bæk tə/",
    spanishApprox: "guet bak tu",
    meaningEs: "responder / volver a contactar a alguien después",
    category: "Trabajo y gestiones",
    level: "A2",
    monthNumber: 2,
    separableNoteEs: "Inseparable: get back to you.",
    exampleEn: "Let me check the numbers and get back to you this afternoon.",
    exampleEs: "Déjame revisar los datos y te escribo esta tarde.",
  },
  {
    id: "pv-follow-up",
    verb: "follow up",
    ipa: "/ˈfɑːloʊ ʌp/",
    spanishApprox: "fó-lou ap",
    meaningEs: "dar seguimiento a un correo, cita o trámite",
    category: "Trabajo y gestiones",
    level: "B1",
    monthNumber: 4,
    separableNoteEs: "Inseparable; suele llevar 'on' o 'with': follow up on the invoice.",
    exampleEn: "I'm calling to follow up on my insurance claim.",
    exampleEs: "Llamo para dar seguimiento a mi reclamo del seguro.",
  },
  {
    id: "pv-fill-out",
    verb: "fill out",
    ipa: "/fɪl aʊt/",
    spanishApprox: "fil aut",
    meaningEs: "llenar o completar un formulario o solicitud",
    category: "Trabajo y gestiones",
    level: "A2",
    monthNumber: 3,
    separableNoteEs: "Separable: fill out this form / fill it out.",
    exampleEn: "Please fill out this short form before your appointment.",
    exampleEs: "Por favor llena este formulario corto antes de tu cita.",
  },
  {
    id: "pv-put-off",
    verb: "put off",
    ipa: "/pʊt ɔːf/",
    spanishApprox: "put of",
    meaningEs: "posponer o dejar algo para después",
    category: "Trabajo y gestiones",
    level: "B1",
    monthNumber: 4,
    separableNoteEs: "Separable: put off the meeting / put it off.",
    exampleEn: "We can't put off that dental checkup any longer.",
    exampleEs: "Ya no podemos posponer más ese chequeo dental.",
  },
  {
    id: "pv-bring-up",
    verb: "bring up",
    ipa: "/brɪŋ ʌp/",
    spanishApprox: "bring ap",
    meaningEs: "sacar un tema en una conversación o reunión",
    category: "Trabajo y gestiones",
    level: "B1",
    monthNumber: 4,
    separableNoteEs: "Separable: bring up a valid point / bring it up.",
    exampleEn: "Thanks for bringing up that budget question during the meeting.",
    exampleEs: "Gracias por sacar ese tema del presupuesto durante la reunión.",
  },
  {
    id: "pv-look-into",
    verb: "look into",
    ipa: "/lʊk ˈɪntuː/",
    spanishApprox: "luk ín-tu",
    meaningEs: "investigar o revisar un problema a fondo",
    category: "Trabajo y gestiones",
    level: "B1",
    monthNumber: 4,
    separableNoteEs: "Inseparable: look into the charge.",
    exampleEn: "I'll look into the billing error right away.",
    exampleEs: "Voy a revisar ese error de facturación de inmediato.",
  },
  {
    id: "pv-set-up",
    verb: "set up",
    ipa: "/sɛt ʌp/",
    spanishApprox: "set ap",
    meaningEs: "agendar una reunión, configurar o montar algo",
    category: "Trabajo y gestiones",
    level: "A2",
    monthNumber: 2,
    separableNoteEs: "Separable: set up a call / set it up.",
    exampleEn: "Let's set up a quick call for Thursday morning.",
    exampleEs: "Agendemos una llamada breve para el jueves por la mañana.",
  },
  {
    id: "pv-wrap-up",
    verb: "wrap up",
    ipa: "/ræp ʌp/",
    spanishApprox: "rap ap",
    meaningEs: "cerrar o concluir una reunión o tarea",
    category: "Trabajo y gestiones",
    level: "B2",
    monthNumber: 6,
    separableNoteEs: "Separable: wrap this up / wrap up the project.",
    exampleEn: "Let's wrap up this discussion and lock in the next steps.",
    exampleEs: "Cerremos esta charla y fijemos los próximos pasos.",
  },
  {
    id: "pv-hold-off",
    verb: "hold off (on)",
    ipa: "/hoʊld ɔːf/",
    spanishApprox: "jould of on",
    meaningEs: "esperar antes de actuar o decidir algo",
    category: "Trabajo y gestiones",
    level: "B2",
    monthNumber: 5,
    separableNoteEs: "Inseparable con 'on': hold off on signing.",
    exampleEn: "I'd rather hold off on buying tickets until tomorrow.",
    exampleEs: "Preferiría esperar antes de comprar los boletos hasta mañana.",
  },
  {
    id: "pv-factor-in",
    verb: "factor in",
    ipa: "/ˈfæktər ɪn/",
    spanishApprox: "fák-tor in",
    meaningEs: "tomar en cuenta / incluir un costo o tiempo al planear",
    category: "Trabajo y gestiones",
    level: "B2",
    monthNumber: 5,
    separableNoteEs: "Separable: factor in traffic / factor it in.",
    exampleEn: "Did you factor in the morning traffic when planning the trip?",
    exampleEs: "¿Tomaste en cuenta el tráfico de la mañana al planear el viaje?",
  },
  // Vida social y viajes
  {
    id: "pv-check-in",
    verb: "check in",
    ipa: "/tʃɛk ɪn/",
    spanishApprox: "chek in",
    meaningEs: "registrarse (en hotel o vuelo) / reportarse con alguien",
    category: "Vida social y viajes",
    level: "A1",
    monthNumber: 1,
    separableNoteEs: "Inseparable: check in at the front desk.",
    exampleEn: "We can check in at the hotel starting at three.",
    exampleEs: "Podemos registrarnos en el hotel a partir de las tres.",
  },
  {
    id: "pv-check-out",
    verb: "check out",
    ipa: "/tʃɛk aʊt/",
    spanishApprox: "chek aut",
    meaningEs: "dejar el hotel y pagar / echar un vistazo a algo",
    category: "Vida social y viajes",
    level: "A2",
    monthNumber: 3,
    separableNoteEs: "Separable solo cuando significa 'echar un vistazo': check it out.",
    exampleEn: "Check out this quiet coffee shop around the corner.",
    exampleEs: "Mira esta cafetería tranquila a la vuelta de la esquina.",
  },
  {
    id: "pv-get-around",
    verb: "get around",
    ipa: "/ɡɛt əˈraʊnd/",
    spanishApprox: "guet a-ráund",
    meaningEs: "moverse o desplazarse por una ciudad",
    category: "Vida social y viajes",
    level: "A2",
    monthNumber: 2,
    separableNoteEs: "Inseparable: get around without a car.",
    exampleEn: "It's super easy to get around downtown by subway.",
    exampleEs: "Es súper fácil moverse por el centro en metro.",
  },
  {
    id: "pv-hang-out",
    verb: "hang out",
    ipa: "/hæŋ aʊt/",
    spanishApprox: "jang aut",
    meaningEs: "pasar el rato con amigos o descansar sin prisa",
    category: "Vida social y viajes",
    level: "A2",
    monthNumber: 3,
    separableNoteEs: "Inseparable: hang out with friends.",
    exampleEn: "We usually hang out at a patio café on Sundays.",
    exampleEs: "Solemos pasar el rato en un café con terraza los domingos.",
  },
  {
    id: "pv-catch-up",
    verb: "catch up",
    ipa: "/kætʃ ʌp/",
    spanishApprox: "kach ap",
    meaningEs: "ponerse al día (con alguien o con trabajo atrasado)",
    category: "Vida social y viajes",
    level: "B1",
    monthNumber: 4,
    separableNoteEs: "Inseparable: catch up over coffee.",
    exampleEn: "It's been months! Let's grab lunch and catch up.",
    exampleEs: "¡Han pasado meses! Vamos a almorzar y nos ponemos al día.",
  },
  {
    id: "pv-run-into",
    verb: "run into",
    ipa: "/rʌn ˈɪntuː/",
    spanishApprox: "ran ín-tu",
    meaningEs: "encontrarse por casualidad con alguien o con un problema",
    category: "Vida social y viajes",
    level: "B1",
    monthNumber: 4,
    separableNoteEs: "Inseparable: I ran into Carlos yesterday.",
    exampleEn: "Guess who I ran into at the supermarket today!",
    exampleEs: "¡Adivina con quién me crucé hoy en el supermercado!",
  },
  {
    id: "pv-look-forward-to",
    verb: "look forward to",
    ipa: "/lʊk ˈfɔːrwərd tuː/",
    spanishApprox: "luk fór-uord tu",
    meaningEs: "tener muchas ganas o ilusión de que llegue algo",
    category: "Vida social y viajes",
    level: "B1",
    monthNumber: 4,
    separableNoteEs: "Inseparable; siempre va seguido de sustantivo o verbo en -ing.",
    exampleEn: "I'm really looking forward to seeing you next week.",
    exampleEs: "Tengo muchas ganas de verte la próxima semana.",
  },
  {
    id: "pv-get-along",
    verb: "get along (with)",
    ipa: "/ɡɛt əˈlɔːŋ/",
    spanishApprox: "guet a-lóng",
    meaningEs: "llevarse bien con alguien",
    category: "Vida social y viajes",
    level: "A2",
    monthNumber: 3,
    separableNoteEs: "Inseparable: get along well with my team.",
    exampleEn: "Fortunately, everyone on my new team gets along well.",
    exampleEs: "Por suerte, todos en mi nuevo equipo se llevan muy bien.",
  },
  // Imprevistos y soluciones
  {
    id: "pv-run-out-of",
    verb: "run out of",
    ipa: "/rʌn aʊt əv/",
    spanishApprox: "ran aut ov",
    meaningEs: "quedarse sin algo (batería, tiempo, café, gasolina)",
    category: "Imprevistos y soluciones",
    level: "A2",
    monthNumber: 3,
    separableNoteEs: "Inseparable: we ran out of milk.",
    exampleEn: "My phone ran out of battery right before the call.",
    exampleEs: "Mi teléfono se quedó sin batería justo antes de la llamada.",
  },
  {
    id: "pv-break-down",
    verb: "break down",
    ipa: "/breɪk daʊn/",
    spanishApprox: "breik daun",
    meaningEs: "averiarse (coche, máquina) / desglosar un tema",
    category: "Imprevistos y soluciones",
    level: "B1",
    monthNumber: 4,
    separableNoteEs: "Separable cuando significa desglosar cifras: break it down.",
    exampleEn: "Our car broke down on the highway on the way home.",
    exampleEs: "Nuestro coche se averió en la autopista camino a casa.",
  },
  {
    id: "pv-give-up",
    verb: "give up",
    ipa: "/ɡɪv ʌp/",
    spanishApprox: "guiv ap",
    meaningEs: "rendirse / dejar un hábito",
    category: "Imprevistos y soluciones",
    level: "A2",
    monthNumber: 3,
    separableNoteEs: "Separable para hábitos: give up sugar / give it up.",
    exampleEn: "Don't give up on speaking English—ten minutes a day adds up.",
    exampleEs: "No te rindas hablando inglés: diez minutos al día suman muchísimo.",
  },
  {
    id: "pv-hold-on",
    verb: "hold on",
    ipa: "/hoʊld ɑːn/",
    spanishApprox: "jould on",
    meaningEs: "esperar un momento (especialmente por teléfono)",
    category: "Imprevistos y soluciones",
    level: "A1",
    monthNumber: 1,
    separableNoteEs: "Inseparable: Hold on a second, please.",
    exampleEn: "Hold on a second while I grab a pen.",
    exampleEs: "Espera un segundo mientras agarro un bolígrafo.",
  },
  {
    id: "pv-find-out",
    verb: "find out",
    ipa: "/faɪnd aʊt/",
    spanishApprox: "faind aut",
    meaningEs: "enterarse o averiguar un dato concreto",
    category: "Imprevistos y soluciones",
    level: "A2",
    monthNumber: 3,
    separableNoteEs: "Inseparable ante cláusulas: find out what happened.",
    exampleEn: "I'll call the clinic to find out what time they open.",
    exampleEs: "Llamaré a la clínica para averiguar a qué hora abren.",
  },
  {
    id: "pv-end-up",
    verb: "end up",
    ipa: "/ɛnd ʌp/",
    spanishApprox: "end ap",
    meaningEs: "terminar o acabar haciendo algo (muchas veces sin planearlo)",
    category: "Imprevistos y soluciones",
    level: "A2",
    monthNumber: 3,
    separableNoteEs: "Inseparable; suele ir con verbo en -ing: ended up staying.",
    exampleEn: "Yesterday I ended up working late because of an urgent call.",
    exampleEs: "Ayer terminé trabajando tarde por una llamada urgente.",
  },
  {
    id: "pv-sort-out",
    verb: "sort out",
    ipa: "/sɔːrt aʊt/",
    spanishApprox: "sort aut",
    meaningEs: "solucionar o poner en orden un problema o detalle",
    category: "Imprevistos y soluciones",
    level: "B2",
    monthNumber: 5,
    separableNoteEs: "Separable: sort out the details / sort it out.",
    exampleEn: "Don't worry, we'll sort out the shipping mix-up today.",
    exampleEs: "No te preocupes, hoy mismo solucionamos la confusión del envío.",
  },
  {
    id: "pv-call-off",
    verb: "call off",
    ipa: "/kɔːl ɔːf/",
    spanishApprox: "col of",
    meaningEs: "cancelar una reunión, evento o plan",
    category: "Imprevistos y soluciones",
    level: "B2",
    monthNumber: 6,
    separableNoteEs: "Separable: call off the trip / call it off.",
    exampleEn: "They had to call off the outdoor dinner due to heavy rain.",
    exampleEs: "Tuvieron que cancelar la cena al aire libre por la lluvia fuerte.",
  },
];

export const CURATED_DICTIONARY: DictionaryEntry[] = [
  {
    id: "dict-actually",
    headwordEn: "actually",
    partOfSpeech: "adverbio",
    ipa: "/ˈæktʃuəli/",
    spanishApprox: "ák-chu-a-li",
    translationsEs: ["en realidad", "de hecho"],
    usageNoteEs:
      "Se usa para corregir amablemente un dato o dar una aclaración real.",
    falseFriendWarningEs:
      "Falso amigo: NO significa 'actualmente'. 'Actualmente' se dice 'currently' o 'nowadays'.",
    examples: [
      {
        en: "Actually, my flight leaves on Tuesday, not Monday.",
        es: "En realidad, mi vuelo sale el martes, no el lunes.",
      },
      {
        en: "That coffee shop is actually really quiet in the mornings.",
        es: "Esa cafetería es, de hecho, muy tranquila por las mañanas.",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-eventually",
    headwordEn: "eventually",
    partOfSpeech: "adverbio",
    ipa: "/ɪˈvɛntʃuəli/",
    spanishApprox: "i-vén-chu-a-li",
    translationsEs: ["finalmente", "con el tiempo", "al cabo de un tiempo"],
    usageNoteEs:
      "Indica que algo ocurre después de un proceso o espera.",
    falseFriendWarningEs:
      "Falso amigo: NO significa 'eventualmente' (ocasionalmente). Para eso usa 'occasionally' o 'from time to time'.",
    examples: [
      {
        en: "If you speak a little every day, you'll eventually feel confident.",
        es: "Si hablas un poco cada día, con el tiempo te sentirás seguro.",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-realize",
    headwordEn: "realize",
    partOfSpeech: "verbo",
    ipa: "/ˈriːəlaɪz/",
    spanishApprox: "ría-laiz",
    translationsEs: ["darse cuenta de", "comprender de repente"],
    usageNoteEs:
      "Verbo cotidianísimo en conversaciones de adultos al notar algo.",
    falseFriendWarningEs:
      "Falso amigo: NO significa 'realizar una tarea'. Para hacer/llevar a cabo usa 'carry out' o 'do'.",
    examples: [
      {
        en: "I didn't realize the store closed at six today.",
        es: "No me di cuenta de que la tienda cerraba a las seis hoy.",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-embarrassed",
    headwordEn: "embarrassed",
    partOfSpeech: "adjetivo",
    ipa: "/ɪmˈbærəst/",
    spanishApprox: "im-bá-rast",
    translationsEs: ["avergonzado/a", "apenado/a"],
    usageNoteEs:
      "Describe vergüenza o incomodidad social.",
    falseFriendWarningEs:
      "Falso amigo clásico: NO significa 'embarazada'. 'Embarazada' se dice 'pregnant'.",
    examples: [
      {
        en: "Don't feel embarrassed when making mistakes—that's how you learn.",
        es: "No te sientas apenado al equivocarte: así es como se aprende.",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-receipt",
    headwordEn: "receipt",
    partOfSpeech: "sustantivo",
    ipa: "/rɪˈsiːt/",
    spanishApprox: "ri-sít",
    translationsEs: ["recibo", "ticket de compra", "comprobante"],
    usageNoteEs:
      "La 'p' es completamente muda. Muy frecuente en cajas y reembolsos.",
    falseFriendWarningEs:
      "No confundir con 'recipe' (/ˈrɛsɪpi/), que es una receta de cocina o médica.",
    examples: [
      {
        en: "Could I get a receipt for my expenses, please?",
        es: "¿Me podría dar un recibo para mis gastos, por favor?",
      },
    ],
    level: "A1",
  },
  {
    id: "dict-schedule",
    headwordEn: "schedule",
    partOfSpeech: "sustantivo / verbo",
    ipa: "/ˈskɛdʒuːl/",
    spanishApprox: "ské-dyul",
    translationsEs: ["horario", "agenda", "programar una cita"],
    usageNoteEs:
      "Empieza directo con sonido /s/ sin añadir una 'e' al inicio.",
    examples: [
      {
        en: "My schedule is pretty packed this week, sorry.",
        es: "Mi agenda está bastante llena esta semana, disculpa.",
      },
      {
        en: "Let's schedule a follow-up call for Monday.",
        es: "Programemos una llamada de seguimiento para el lunes.",
      },
    ],
    relatedPhrasalVerbs: ["set up", "put off"],
    level: "A2",
  },
  {
    id: "dict-reschedule",
    headwordEn: "reschedule",
    partOfSpeech: "verbo",
    ipa: "/riːˈskɛdʒuːl/",
    spanishApprox: "ri-ské-dyul",
    translationsEs: ["reprogramar", "cambiar de fecha una cita"],
    usageNoteEs:
      "Es el verbo exacto para mover citas médicas, vuelos o reuniones.",
    falseFriendWarningEs:
      "Evita decir 'reprogram' para citas; 'reprogram' solo se usa para software o dispositivos.",
    examples: [
      {
        en: "I need to reschedule my dentist appointment for Friday.",
        es: "Necesito reprogramar mi cita con el dentista para el viernes.",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-available",
    headwordEn: "available",
    partOfSpeech: "adjetivo",
    ipa: "/əˈveɪləbəl/",
    spanishApprox: "a-véi-la-bol",
    translationsEs: ["disponible", "libre"],
    usageNoteEs:
      "Se usa tanto para personas ('¿estás libre?') como para productos o mesas.",
    examples: [
      {
        en: "Are you available for a ten-minute call around noon?",
        es: "¿Estás disponible para una llamada de diez minutos cerca del mediodía?",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-commute",
    headwordEn: "commute",
    partOfSpeech: "sustantivo / verbo",
    ipa: "/kəˈmjuːt/",
    spanishApprox: "co-miút",
    translationsEs: ["trayecto diario al trabajo", "viajar diariamente al trabajo"],
    usageNoteEs:
      "Palabra clave para hablar de tráfico, trenes y vida laboral adulta.",
    examples: [
      {
        en: "How long is your morning commute?",
        es: "¿Cuánto dura tu trayecto al trabajo por la mañana?",
      },
    ],
    relatedPhrasalVerbs: ["get around", "drop off"],
    level: "B1",
  },
  {
    id: "dict-deadline",
    headwordEn: "deadline",
    partOfSpeech: "sustantivo",
    ipa: "/ˈdɛdlaɪn/",
    spanishApprox: "déd-lain",
    translationsEs: ["fecha límite", "plazo máximo de entrega"],
    usageNoteEs:
      "Se combina normalmente con 'meet a deadline' (cumplir) o 'miss a deadline' (pasarse).",
    examples: [
      {
        en: "We have a tight deadline for Friday afternoon.",
        es: "Tenemos un plazo ajustado para el viernes por la tarde.",
      },
    ],
    relatedPhrasalVerbs: ["wrap up", "factor in"],
    level: "B1",
  },
  {
    id: "dict-refund",
    headwordEn: "refund",
    partOfSpeech: "sustantivo / verbo",
    ipa: "/ˈriːfʌnd/",
    spanishApprox: "rí-fand",
    translationsEs: ["reembolso", "devolución de dinero"],
    usageNoteEs:
      "Como sustantivo se acentúa la primera sílaba ('rí-fand'); como verbo suele acentuarse la segunda.",
    examples: [
      {
        en: "Can I get a full refund if I return this within 14 days?",
        es: "¿Puedo recibir un reembolso completo si lo devuelvo dentro de 14 días?",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-overwhelmed",
    headwordEn: "overwhelmed",
    partOfSpeech: "adjetivo",
    ipa: "/ˌoʊvərˈwɛlmd/",
    spanishApprox: "ou-ver-uélmd",
    translationsEs: ["abrumado/a", "saturado/a"],
    usageNoteEs:
      "Expresa con naturalidad cuando tienes demasiado trabajo o demasiada información.",
    examples: [
      {
        en: "Don't feel overwhelmed—just practice fifteen minutes a day.",
        es: "No te sientas abrumado: solo practica quince minutos al día.",
      },
    ],
    level: "B2",
  },
  {
    id: "dict-wiggle-room",
    headwordEn: "wiggle room",
    partOfSpeech: "expresión",
    ipa: "/ˈwɪɡəl ruːm/",
    spanishApprox: "uí-gol rum",
    translationsEs: ["margen de maniobra", "flexibilidad en un acuerdo"],
    usageNoteEs:
      "Muy usada en inglés adulto cotidiano y profesional al negociar precios o fechas.",
    examples: [
      {
        en: "Is there any wiggle room on the delivery date?",
        es: "¿Hay algo de margen en la fecha de entrega?",
      },
    ],
    level: "B2",
  },
  {
    id: "dict-groceries",
    headwordEn: "groceries",
    partOfSpeech: "sustantivo plural",
    ipa: "/ˈɡroʊsəriz/",
    spanishApprox: "gróu-se-riz",
    translationsEs: ["compras del supermercado", "víveres / despensa"],
    usageNoteEs:
      "Siempre se usa en plural al hablar de hacer la compra semanal de alimentos.",
    examples: [
      {
        en: "I need to pick up some groceries on my way home.",
        es: "Necesito pasar por la despensa camino a casa.",
      },
    ],
    relatedPhrasalVerbs: ["pick up", "run out of"],
    level: "A1",
  },
  {
    id: "dict-sensible",
    headwordEn: "sensible",
    partOfSpeech: "adjetivo",
    ipa: "/ˈsɛnsəbəl/",
    spanishApprox: "sén-sa-bol",
    translationsEs: ["sensato/a", "prudente", "razonable"],
    usageNoteEs:
      "Describe una decisión práctica y lógica.",
    falseFriendWarningEs:
      "Falso amigo: NO significa 'sensible' (emotivo). 'Sensible' emocionalmente se dice 'sensitive'.",
    examples: [
      {
        en: "Setting a small daily goal is the most sensible approach.",
        es: "Fijar una meta diaria corta es el enfoque más sensato.",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-pretend",
    headwordEn: "pretend",
    partOfSpeech: "verbo",
    ipa: "/prɪˈtɛnd/",
    spanishApprox: "pri-ténd",
    translationsEs: ["fingir", "simular"],
    usageNoteEs:
      "Significa hacer como que algo es verdad cuando no lo es.",
    falseFriendWarningEs:
      "Falso amigo: NO significa 'pretender / tener la intención'. Para eso usa 'intend to' o 'aim to'.",
    examples: [
      {
        en: "Let's pretend you're checking into a hotel in London.",
        es: "Hagamos como que te estás registrando en un hotel de Londres.",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-available",
    headwordEn: "available",
    partOfSpeech: "adjetivo",
    ipa: "/əˈveɪləbəl/",
    spanishApprox: "a-véi-la-bol",
    translationsEs: ["disponible", "libre"],
    usageNoteEs: "Imprescindible para citas, horarios, productos en tienda o habitaciones.",
    examples: [
      {
        en: "Are you available for a quick call tomorrow morning?",
        es: "¿Estás disponible para una llamada rápida mañana por la mañana?",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-appointment",
    headwordEn: "appointment",
    partOfSpeech: "sustantivo",
    ipa: "/əˈpɔɪntmənt/",
    spanishApprox: "a-póint-ment",
    translationsEs: ["cita (médica, bancaria o formal)"],
    usageNoteEs: "Usa 'appointment' para citas profesionales o médicas; para cita romántica usa 'date'.",
    examples: [
      {
        en: "I need to reschedule my dentist appointment for Friday.",
        es: "Necesito reprogramar mi cita con el dentista para el viernes.",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-receipt",
    headwordEn: "receipt",
    partOfSpeech: "sustantivo",
    ipa: "/rɪˈsiːt/",
    spanishApprox: "ri-síit",
    translationsEs: ["recibo", "comprobante", "ticket de compra"],
    usageNoteEs: "La letra 'p' es completamente muda. Nunca se pronuncia 're-cipt'.",
    examples: [
      {
        en: "Could I get a receipt for my expense report, please?",
        es: "¿Me podrías dar un recibo para mi reporte de gastos, por favor?",
      },
    ],
    level: "A1",
  },
  {
    id: "dict-refund",
    headwordEn: "refund",
    partOfSpeech: "sustantivo / verbo",
    ipa: "/ˈriːfʌnd/",
    spanishApprox: "ríi-fand",
    translationsEs: ["reembolso", "devolución de dinero"],
    usageNoteEs: "Muy usado en tiendas, vuelos, hoteles y compras en línea.",
    examples: [
      {
        en: "The item arrived damaged, so I requested a full refund.",
        es: "El artículo llegó dañado, así que pedí un reembolso completo.",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-deadline",
    headwordEn: "deadline",
    partOfSpeech: "sustantivo",
    ipa: "/ˈdɛdlaɪn/",
    spanishApprox: "déd-lain",
    translationsEs: ["fecha límite", "plazo de entrega"],
    usageNoteEs: "Se combina con verbos como 'meet a deadline' (cumplir) o 'miss a deadline' (incumplir).",
    examples: [
      {
        en: "We are working hard to meet Friday's deadline.",
        es: "Estamos trabajando duro para cumplir la fecha límite del viernes.",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-budget",
    headwordEn: "budget",
    partOfSpeech: "sustantivo / verbo",
    ipa: "/ˈbʌdʒɪt/",
    spanishApprox: "bá-yet",
    translationsEs: ["presupuesto", "presupuestar"],
    usageNoteEs: "Útil tanto en finanzas personales como en proyectos laborales.",
    examples: [
      {
        en: "We need to stay within our monthly budget.",
        es: "Necesitamos mantenernos dentro de nuestro presupuesto mensual.",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-commute",
    headwordEn: "commute",
    partOfSpeech: "verbo / sustantivo",
    ipa: "/kəˈmjuːt/",
    spanishApprox: "co-miút",
    translationsEs: ["trasladarse al trabajo", "trayecto diario"],
    usageNoteEs: "Resume en una sola palabra el viaje diario de casa al trabajo y de vuelta.",
    examples: [
      {
        en: "My morning commute takes about thirty minutes by train.",
        es: "Mi trayecto matutino al trabajo toma unos treinta minutos en tren.",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-groceries",
    headwordEn: "groceries",
    partOfSpeech: "sustantivo plural",
    ipa: "/ˈɡroʊsəriz/",
    spanishApprox: "gróu-se-riz",
    translationsEs: ["compras del supermercado", "víveres", "despensa"],
    usageNoteEs: "Siempre se usa en plural al hablar de los alimentos que compras para casa.",
    examples: [
      {
        en: "I'll pick up some groceries on my way home.",
        es: "Pasaré a comprar víveres de camino a casa.",
      },
    ],
    level: "A1",
  },
  {
    id: "dict-errands",
    headwordEn: "errands",
    partOfSpeech: "sustantivo plural",
    ipa: "/ˈɛrəndz/",
    spanishApprox: "é-rends",
    translationsEs: ["mandados", "recados", "diligencias"],
    usageNoteEs: "Se combina casi siempre con 'run': 'run errands' (hacer diligencias).",
    examples: [
      {
        en: "I have a few errands to run before noon.",
        es: "Tengo algunas diligencias que hacer antes del mediodía.",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-bill",
    headwordEn: "bill",
    partOfSpeech: "sustantivo",
    ipa: "/bɪl/",
    spanishApprox: "bil",
    translationsEs: ["cuenta (restaurante)", "factura de servicio", "billete"],
    usageNoteEs: "En EE. UU. también se usa 'check' en restaurantes ('Could we get the check?').",
    examples: [
      {
        en: "Could we split the bill between the two of us?",
        es: "¿Podríamos dividir la cuenta entre los dos?",
      },
    ],
    level: "A1",
  },
  {
    id: "dict-tip",
    headwordEn: "tip",
    partOfSpeech: "sustantivo / verbo",
    ipa: "/tɪp/",
    spanishApprox: "tip",
    translationsEs: ["propina", "consejo práctico", "punta"],
    usageNoteEs: "Dos usos diarios muy frecuentes: dejar propina o dar un consejo breve.",
    examples: [
      {
        en: "Thanks for the pronunciation tip—that really helped!",
        es: "Gracias por el consejo de pronunciación, ¡me ayudó muchísimo!",
      },
    ],
    level: "A1",
  },
  {
    id: "dict-weather",
    headwordEn: "weather",
    partOfSpeech: "sustantivo",
    ipa: "/ˈwɛðər/",
    spanishApprox: "ué-der",
    translationsEs: ["clima", "tiempo atmosférico"],
    usageNoteEs: "Es incontable en inglés: di 'nice weather' (nunca 'a nice weather').",
    examples: [
      {
        en: "The weather looks clear today, so let's walk.",
        es: "El clima se ve despejado hoy, así que caminemos.",
      },
    ],
    level: "A1",
  },
  {
    id: "dict-crowded",
    headwordEn: "crowded",
    partOfSpeech: "adjetivo",
    ipa: "/ˈkraʊdɪd/",
    spanishApprox: "kráu-did",
    translationsEs: ["lleno de gente", "abarrotado", "concurrido"],
    usageNoteEs: "Perfecto para describir el metro, restaurantes o tiendas en hora pico.",
    examples: [
      {
        en: "The subway gets really crowded around eight o'clock.",
        es: "El metro se llena muchísimo alrededor de las ocho.",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-nearby",
    headwordEn: "nearby",
    partOfSpeech: "adverbio / adjetivo",
    ipa: "/ˌnɪrˈbaɪ/",
    spanishApprox: "nir-bái",
    translationsEs: ["cerca", "cercano/a"],
    usageNoteEs: "Más práctico que 'close to here' al preguntar por farmacias, bancos o cafés.",
    examples: [
      {
        en: "Is there a good pharmacy nearby?",
        es: "¿Hay una buena farmacia cerca de aquí?",
      },
    ],
    level: "A1",
  },
  {
    id: "dict-reliable",
    headwordEn: "reliable",
    partOfSpeech: "adjetivo",
    ipa: "/rɪˈlaɪəbəl/",
    spanishApprox: "ri-lái-a-bol",
    translationsEs: ["confiable", "fiable", "seguro"],
    usageNoteEs: "Aplica a personas puntuales, autos, transporte o fuentes de información.",
    examples: [
      {
        en: "Public transit here is clean and very reliable.",
        es: "El transporte público aquí es limpio y muy confiable.",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-convenient",
    headwordEn: "convenient",
    partOfSpeech: "adjetivo",
    ipa: "/kənˈviːniənt/",
    spanishApprox: "con-víi-nient",
    translationsEs: ["práctico", "cómodo", "conveniente"],
    usageNoteEs: "Indica que algo te ahorra tiempo o esfuerzo por su ubicación u horario.",
    examples: [
      {
        en: "Paying with my phone is super convenient.",
        es: "Pagar con mi teléfono es súper práctico.",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-affordable",
    headwordEn: "affordable",
    partOfSpeech: "adjetivo",
    ipa: "/əˈfɔːrdəbəl/",
    spanishApprox: "a-fór-da-bol",
    translationsEs: ["asequible", "accesible de precio", "económico"],
    usageNoteEs: "Suena más elegante y adulto que decir simplemente 'cheap' (que a veces implica mala calidad).",
    examples: [
      {
        en: "We found an affordable hotel right near the station.",
        es: "Encontramos un hotel asequible justo cerca de la estación.",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-overwhelmed",
    headwordEn: "overwhelmed",
    partOfSpeech: "adjetivo",
    ipa: "/ˌoʊvərˈwɛlmd/",
    spanishApprox: "ou-ver-uélmd",
    translationsEs: ["abrumado/a", "saturado/a"],
    usageNoteEs: "Muy común en conversaciones adultas cuando hay demasiado trabajo o información.",
    examples: [
      {
        en: "Don't feel overwhelmed—just practice fifteen minutes a day.",
        es: "No te sientas abrumado; solo practica quince minutos al día.",
      },
    ],
    level: "B2",
  },
  {
    id: "dict-fluent",
    headwordEn: "fluent",
    partOfSpeech: "adjetivo",
    ipa: "/ˈfluːənt/",
    spanishApprox: "flú-ent",
    translationsEs: ["fluido/a", "que domina un idioma con soltura"],
    usageNoteEs: "Se combina con 'in': 'fluent in English'.",
    examples: [
      {
        en: "My goal is to become confident and fluent in everyday English.",
        es: "Mi meta es ganar confianza y fluidez en el inglés diario.",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-feedback",
    headwordEn: "feedback",
    partOfSpeech: "sustantivo incontable",
    ipa: "/ˈfiːdbæk/",
    spanishApprox: "fíid-bak",
    translationsEs: ["retroalimentación", "comentarios", "devolución"],
    usageNoteEs: "Es incontable: nunca digas 'a feedback' ni 'feedbacks'; usa 'some feedback'.",
    examples: [
      {
        en: "I'd love to hear your feedback on this draft.",
        es: "Me encantaría escuchar tus comentarios sobre este borrador.",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-update",
    headwordEn: "update",
    partOfSpeech: "sustantivo / verbo",
    ipa: "/ˈʌpdeɪt/",
    spanishApprox: "áp-deit",
    translationsEs: ["actualización", "novedad", "poner al día"],
    usageNoteEs: "Básico en trabajo y mensajes diarios: 'give someone a quick update'.",
    examples: [
      {
        en: "Just wanted to give you a quick update on the order.",
        es: "Solo quería darte una actualización rápida sobre el pedido.",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-delay",
    headwordEn: "delay",
    partOfSpeech: "sustantivo / verbo",
    ipa: "/dɪˈleɪ/",
    spanishApprox: "di-léi",
    translationsEs: ["retraso", "demora", "retrasar"],
    usageNoteEs: "Clave en aeropuertos, envíos y correos de trabajo.",
    examples: [
      {
        en: "Sorry for the delay in getting back to you.",
        es: "Disculpa la demora en responderte.",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-confirm",
    headwordEn: "confirm",
    partOfSpeech: "verbo",
    ipa: "/kənˈfɜːrm/",
    spanishApprox: "con-férm",
    translationsEs: ["confirmar", "verificar"],
    usageNoteEs: "Se usa a diario en reservas, citas y acuerdos por mensaje.",
    examples: [
      {
        en: "Could you confirm the time for tomorrow's meeting?",
        es: "¿Podrías confirmar la hora de la reunión de mañana?",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-cancel",
    headwordEn: "cancel",
    partOfSpeech: "verbo",
    ipa: "/ˈkænsəl/",
    spanishApprox: "kán-sel",
    translationsEs: ["cancelar", "anular"],
    usageNoteEs: "Para posponer (no anular del todo), usa 'reschedule' o 'put off'.",
    examples: [
      {
        en: "Unfortunately, I have to cancel my reservation.",
        es: "Lamentablemente, tengo que cancelar mi reserva.",
      },
    ],
    level: "A1",
  },
  {
    id: "dict-borrow",
    headwordEn: "borrow",
    partOfSpeech: "verbo",
    ipa: "/ˈbɑːroʊ/",
    spanishApprox: "bá-rou",
    translationsEs: ["pedir prestado"],
    usageNoteEs: "Tú recibes algo prestado ('Can I borrow your pen?').",
    falseFriendWarningEs: "No lo confundas con 'lend': 'borrow' es pedir prestado; 'lend' es prestar a alguien.",
    examples: [
      {
        en: "Could I borrow your charger for ten minutes?",
        es: "¿Me podrías prestar tu cargador diez minutos?",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-lend",
    headwordEn: "lend",
    partOfSpeech: "verbo",
    ipa: "/lɛnd/",
    spanishApprox: "lend",
    translationsEs: ["prestar (dar algo prestado)"],
    usageNoteEs: "Pasado irregular: 'lent'. Ejemplo: 'She lent me her umbrella.'",
    examples: [
      {
        en: "Can you lend me a hand with these bags?",
        es: "¿Me puedes echar una mano con estas bolsas?",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-assist",
    headwordEn: "assist",
    partOfSpeech: "verbo",
    ipa: "/əˈsɪst/",
    spanishApprox: "a-síst",
    translationsEs: ["ayudar", "asistir (apoyar a alguien)"],
    usageNoteEs: "Es un sinónimo formal de 'help', muy usado en atención al cliente.",
    falseFriendWarningEs: "Falso amigo: NO significa 'asistir a un evento o clase'. Para ir a un evento usa 'attend'.",
    examples: [
      {
        en: "How can I assist you today?",
        es: "¿En qué le puedo ayudar hoy?",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-attend",
    headwordEn: "attend",
    partOfSpeech: "verbo",
    ipa: "/əˈtɛnd/",
    spanishApprox: "a-ténd",
    translationsEs: ["asistir a (una reunión, clase o evento)"],
    usageNoteEs: "Se usa directo sin 'to': 'attend a meeting', nunca 'attend to a meeting'.",
    examples: [
      {
        en: "Will you be able to attend Thursday's workshop?",
        es: "¿Podrás asistir al taller del jueves?",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-exit",
    headwordEn: "exit",
    partOfSpeech: "sustantivo / verbo",
    ipa: "/ˈɛɡzɪt/",
    spanishApprox: "ég-zit",
    translationsEs: ["salida", "salir"],
    usageNoteEs: "Básico en aeropuertos, carreteras, edificios y estaciones.",
    falseFriendWarningEs: "Falso amigo: NO significa 'éxito'. 'Éxito' en inglés es 'success'.",
    examples: [
      {
        en: "Take the next exit on the right.",
        es: "Toma la siguiente salida a la derecha.",
      },
    ],
    level: "A1",
  },
  {
    id: "dict-success",
    headwordEn: "success",
    partOfSpeech: "sustantivo",
    ipa: "/səkˈsɛs/",
    spanishApprox: "sak-sés",
    translationsEs: ["éxito", "logro"],
    usageNoteEs: "El adjetivo es 'successful' (exitoso/a) y el verbo es 'succeed' (tener éxito).",
    examples: [
      {
        en: "Daily consistency is the key to long-term success.",
        es: "La constancia diaria es la clave del éxito a largo plazo.",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-resume",
    headwordEn: "resume",
    partOfSpeech: "verbo / sustantivo",
    ipa: "/rɪˈzuːm/ · /ˈrɛzəmeɪ/",
    spanishApprox: "ri-zúum (reanudar) · ré-su-mei (currículum)",
    translationsEs: ["reanudar (verbo)", "currículum vitae (sustantivo)"],
    usageNoteEs: "Como verbo significa continuar tras una pausa; como sustantivo (résumé) es hoja de vida.",
    falseFriendWarningEs: "Falso amigo: NO significa 'resumir'. Para resumir usa 'summarize' o 'sum up'.",
    examples: [
      {
        en: "Let's take a short break and resume at three o'clock.",
        es: "Tomemos un descanso breve y reanudemos a las tres.",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-support",
    headwordEn: "support",
    partOfSpeech: "verbo / sustantivo",
    ipa: "/səˈpɔːrt/",
    spanishApprox: "sa-pórt",
    translationsEs: ["apoyar", "respaldar", "soporte"],
    usageNoteEs: "Significa dar apoyo moral, técnico o económico.",
    falseFriendWarningEs: "Falso amigo: NO significa 'soportar / aguantar'. Para aguantar usa 'stand' o 'put up with'.",
    examples: [
      {
        en: "Thank you so much for supporting my decision.",
        es: "Muchas gracias por apoyar mi decisión.",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-notice",
    headwordEn: "notice",
    partOfSpeech: "verbo / sustantivo",
    ipa: "/ˈnoʊtɪs/",
    spanishApprox: "nóu-tis",
    translationsEs: ["notar", "darse cuenta", "aviso previo"],
    usageNoteEs: "También se usa en 'short notice' (con poca anticipación).",
    falseFriendWarningEs: "Falso amigo: NO significa 'noticia'. 'Noticias' se dice 'news'.",
    examples: [
      {
        en: "Sorry for the short notice, could we move the call to 4 PM?",
        es: "Disculpa el aviso con poca anticipación, ¿podemos mover la llamada a las 4 PM?",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-eventually",
    headwordEn: "eventually",
    partOfSpeech: "adverbio",
    ipa: "/ɪˈvɛntʃuəli/",
    spanishApprox: "i-vén-chua-li",
    translationsEs: ["finalmente", "con el tiempo", "al final"],
    usageNoteEs: "Indica que algo ocurrirá después de un proceso o espera.",
    falseFriendWarningEs: "Falso amigo: NO significa 'eventualmente / de vez en cuando'. Para eso usa 'occasionally' o 'possibly'.",
    examples: [
      {
        en: "If you speak a little every day, it eventually feels natural.",
        es: "Si hablas un poco cada día, con el tiempo se siente natural.",
      },
    ],
    level: "B1",
  },
  {
    id: "dict-make-sense",
    headwordEn: "make sense",
    partOfSpeech: "expresión",
    ipa: "/meɪk sɛns/",
    spanishApprox: "meik sens",
    translationsEs: ["tener sentido", "ser lógico"],
    usageNoteEs: "Una de las expresiones más útiles de todo el inglés adulto para confirmar comprensión.",
    examples: [
      {
        en: "That makes total sense—thanks for explaining it.",
        es: "Eso tiene todo el sentido, gracias por explicarlo.",
      },
    ],
    level: "A2",
  },
  {
    id: "dict-sounds-good",
    headwordEn: "sounds good",
    partOfSpeech: "expresión",
    ipa: "/saʊndz ɡʊd/",
    spanishApprox: "sáundz gud",
    translationsEs: ["me parece bien", "suena genial", "de acuerdo"],
    usageNoteEs: "La forma más natural de aceptar un plan, horario o propuesta sin sonar robótico.",
    examples: [
      {
        en: "Meet you at seven by the café? — Sounds good!",
        es: "¿Nos vemos a las siete junto al café? — ¡Me parece bien!",
      },
    ],
    level: "A1",
  },
];

export const MONTHLY_EXAMS: MonthlyExamConfig[] = [
  {
    month: 1,
    level: "A1",
    titleEs: "Examen integrador · Mes 1 (Nivel A1)",
    passingScore: 70,
    sectionIds: ["a1-s1-coffee", "a1-s2-errands"],
    questions: [
      {
        id: "m1-q1",
        skillType: "listening",
        skillLabelEs: "Comprensión auditiva",
        promptEs: "Escucha el audio y elige qué está pidiendo la persona:",
        audioTextEn: "Could I get an iced latte with oat milk to go, please?",
        options: [
          "Un latte frío con leche de avena para llevar",
          "Un té caliente con azúcar para tomar aquí",
          "La cuenta y un recibo para pagar con tarjeta",
        ],
        correctOption: "Un latte frío con leche de avena para llevar",
        explanationEs:
          "'Iced latte with oat milk to go' significa latte frío con leche de avena para llevar.",
      },
      {
        id: "m1-q2",
        skillType: "translation",
        skillLabelEs: "Traducción natural",
        promptEs: "¿Cómo pides un comprobante de compra en caja sin usar falsos amigos?",
        options: [
          "Could I get a receipt, please?",
          "Could I get a recipe, please?",
          "Give me one ticket of buy.",
        ],
        correctOption: "Could I get a receipt, please?",
        explanationEs:
          "'Receipt' (con 'p' muda) es recibo; 'recipe' significa receta de cocina.",
      },
      {
        id: "m1-q3",
        skillType: "phrasal_verb",
        skillLabelEs: "Phrasal Verb cotidiano",
        promptEs:
          "Completa la frase al salir de casa: “Don't forget to _____ the stove before leaving.”",
        options: ["turn off", "put on", "wake up"],
        correctOption: "turn off",
        explanationEs:
          "'Turn off' significa apagar luces o electrodomésticos.",
      },
      {
        id: "m1-q4",
        skillType: "context",
        skillLabelEs: "Uso en tienda",
        promptEs:
          "Un vendedor pregunta si necesitas ayuda, pero solo quieres mirar tranquilo. ¿Qué respondes?",
        options: [
          "I'm just browsing for now, thanks.",
          "I am only seeing things, bye.",
          "Do you take contactless or Apple Pay?",
        ],
        correctOption: "I'm just browsing for now, thanks.",
        explanationEs:
          "'I'm just browsing' es la forma natural y amable de decir 'solo estoy mirando'.",
      },
    ],
    practicalPrompt: {
      situationEs:
        "Estás pagando un café en el mostrador. Pide si aceptan pago sin contacto y pide tu recibo.",
      targetMeaningEs:
        "¿Aceptan pago sin contacto? Y ¿me podrías dar un recibo, por favor?",
      sampleAnswerEn:
        "Do you take contactless? Also, could I get a receipt, please?",
      hintEs: "Usa 'Do you take...' y 'Could I get a receipt, please?'.",
    },
  },
  {
    month: 2,
    level: "A2",
    titleEs: "Examen integrador · Mes 2 (Nivel A2)",
    passingScore: 70,
    sectionIds: ["a2-s1-city", "a2-s2-office"],
    questions: [
      {
        id: "m2-q1",
        skillType: "listening",
        skillLabelEs: "Comprensión auditiva",
        promptEs: "Escucha el mensaje de un compañero de trabajo y elige su sentido:",
        audioTextEn: "Sorry, I'm running a little behind schedule today.",
        options: [
          "Se disculpa porque va un poco retrasado con el horario",
          "Avisa que canceló la reunión hasta el lunes",
          "Pregunta cómo estuvo tu fin de semana",
        ],
        correctOption: "Se disculpa porque va un poco retrasado con el horario",
        explanationEs:
          "'Running behind schedule' es la expresión natural para avisar un retraso de agenda.",
      },
      {
        id: "m2-q2",
        skillType: "translation",
        skillLabelEs: "Traducción sin errores",
        promptEs: "¿Cómo dices correctamente “Creo que me pasé de mi parada”?",
        options: [
          "I think I missed my stop.",
          "I think I lost my station.",
          "I believe I passed my foot.",
        ],
        correctOption: "I think I missed my stop.",
        explanationEs:
          "Para paradas, trenes o buses perdidos se usa el verbo 'miss', nunca 'lose'.",
      },
      {
        id: "m2-q3",
        skillType: "phrasal_verb",
        skillLabelEs: "Phrasal Verb laboral",
        promptEs:
          "Quieres responder cuando confirmes un dato: “Let me check and _____ you.”",
        options: ["get back to", "drop off", "take off"],
        correctOption: "get back to",
        explanationEs:
          "'Get back to someone' significa volver a contactar a alguien con una respuesta.",
      },
      {
        id: "m2-q4",
        skillType: "context",
        skillLabelEs: "Transporte urbano",
        promptEs:
          "Preguntas cuánto tiempo se tarda caminando hasta la estación:",
        options: [
          "How long does it take on foot?",
          "How many time is in walking?",
          "How far by two feet?",
        ],
        correctOption: "How long does it take on foot?",
        explanationEs:
          "'On foot' es la expresión fija para decir 'a pie / caminando'.",
      },
    ],
    practicalPrompt: {
      situationEs:
        "Entras tarde a una videollamada laboral y necesitas avisar que vas retrasado pero confirmarás el dato después.",
      targetMeaningEs:
        "Disculpa, voy un poco retrasado hoy. Déjame confirmarlo y te respondo más tarde.",
      sampleAnswerEn:
        "Sorry, I'm running a little behind schedule. Let me double-check and get back to you.",
      hintEs: "Combina 'running behind schedule' + 'get back to you'.",
    },
  },
  {
    month: 3,
    level: "A2",
    titleEs: "Examen integrador · Mes 3 (Nivel A2 consolidado)",
    passingScore: 70,
    sectionIds: ["a2-s3-stories"],
    questions: [
      {
        id: "m3-q1",
        skillType: "listening",
        skillLabelEs: "Oído en habla rápida",
        promptEs: "Escucha la frase rápida y elige qué significa:",
        audioTextEn: "Yesterday I ended up working late, so I'm going to take it easy tonight.",
        options: [
          "Ayer terminó trabajando tarde, así que hoy descansará tranquilo",
          "Ayer renunció a su empleo para viajar el fin de semana",
          "Hoy trabajará doble turno por la noche",
        ],
        correctOption:
          "Ayer terminó trabajando tarde, así que hoy descansará tranquilo",
        explanationEs:
          "'Ended up working late' = terminó trabajando tarde; 'take it easy' = tomárselo con calma.",
      },
      {
        id: "m3-q2",
        skillType: "phrasal_verb",
        skillLabelEs: "Phrasal Verb frecuente",
        promptEs:
          "Te quedaste sin batería justo antes de llamar: “My phone _____ battery.”",
        options: ["ran out of", "woke up", "filled out"],
        correctOption: "ran out of",
        explanationEs:
          "'Run out of' (en pasado: ran out of) significa quedarse sin existencias o energía.",
      },
      {
        id: "m3-q3",
        skillType: "translation",
        skillLabelEs: "Pasado cotidiano",
        promptEs:
          "Quieres preguntar si la otra persona alcanzó a ver tu mensaje anterior:",
        options: [
          "Did you catch the message I sent earlier?",
          "Do you see my message of before?",
          "Were you looking the message I did send?",
        ],
        correctOption: "Did you catch the message I sent earlier?",
        explanationEs:
          "'Did you catch...' en conversación natural equivale a '¿llegaste a ver / escuchar...?'.",
      },
      {
        id: "m3-q4",
        skillType: "context",
        skillLabelEs: "Falso amigo",
        promptEs:
          "Elige la frase que usa correctamente 'actually' ('en realidad'):",
        options: [
          "Actually, the meeting moved to four o'clock.",
          "Actually I live in Bogotá for five years (hablando del presente).",
          "Actually means right now in this month.",
        ],
        correctOption: "Actually, the meeting moved to four o'clock.",
        explanationEs:
          "'Actually' significa 'de hecho / en realidad', no 'actualmente'.",
      },
    ],
    practicalPrompt: {
      situationEs:
        "Un amigo te pregunta qué hiciste ayer y qué planes tienes para este fin de semana.",
      targetMeaningEs:
        "Ayer terminé trabajando tarde, así que este fin de semana voy a descansar tranquilo.",
      sampleAnswerEn:
        "Yesterday I ended up working late, so I'm going to take it easy this weekend.",
      hintEs: "Usa 'ended up' en pasado y 'take it easy'.",
    },
  },
  {
    month: 4,
    level: "B1",
    titleEs: "Examen integrador · Mes 4 (Nivel B1)",
    passingScore: 70,
    sectionIds: ["b1-s1-meetings", "b1-s2-services"],
    questions: [
      {
        id: "m4-q1",
        skillType: "listening",
        skillLabelEs: "Comprensión telefónica",
        promptEs: "Escucha el audio y selecciona el motivo de la llamada:",
        audioTextEn: "Excuse me, there seems to be a mix-up with my reservation.",
        options: [
          "Reporta una confusión o error en su reserva",
          "Quiere cancelar definitivamente su viaje",
          "Está confirmando la contraseña de Wi-Fi",
        ],
        correctOption: "Reporta una confusión o error en su reserva",
        explanationEs:
          "'A mix-up' es un error o confusión administrativa.",
      },
      {
        id: "m4-q2",
        skillType: "translation",
        skillLabelEs: "Falso amigo en citas",
        promptEs: "Necesitas cambiar la fecha de tu cita médica al próximo martes:",
        options: [
          "I need to reschedule my appointment for next Tuesday.",
          "I need to reprogram my cite for the next Tuesday.",
          "I must remake my date on Tuesday.",
        ],
        correctOption: "I need to reschedule my appointment for next Tuesday.",
        explanationEs:
          "Para citas formales se usa 'appointment' y el verbo 'reschedule' (nunca 'reprogram').",
      },
      {
        id: "m4-q3",
        skillType: "phrasal_verb",
        skillLabelEs: "Phrasal Verb en gestiones",
        promptEs:
          "Llamas para dar seguimiento a un trámite pendiente: “I'm calling to _____ my claim.”",
        options: ["follow up on", "give up on", "hang out with"],
        correctOption: "follow up on",
        explanationEs:
          "'Follow up on' significa dar seguimiento a un correo, pedido o reclamo.",
      },
      {
        id: "m4-q4",
        skillType: "context",
        skillLabelEs: "Desacuerdo educado",
        promptEs:
          "En una reunión entiendes la postura de tu colega, pero piensas distinto:",
        options: [
          "I see your point, though I'd look at it differently.",
          "You are wrong, listen to my opinion.",
          "Walking me through that wrong idea.",
        ],
        correctOption: "I see your point, though I'd look at it differently.",
        explanationEs:
          "Suaviza el desacuerdo con 'I see your point, though...' para sonar profesional.",
      },
    ],
    practicalPrompt: {
      situationEs:
        "Llamas a la clínica para cambiar tu cita y además preguntar qué cubre tu seguro.",
      targetMeaningEs:
        "Necesito reprogramar mi cita para la próxima semana y aclarar qué cubre este plan.",
      sampleAnswerEn:
        "I need to reschedule my appointment for next week, and could you clarify what's covered under this plan?",
      hintEs: "Usa 'reschedule my appointment' y 'covered under this plan'.",
    },
  },
  {
    month: 5,
    level: "B2",
    titleEs: "Examen integrador · Mes 5 (Nivel B2 inicial)",
    passingScore: 70,
    sectionIds: ["b2-s1-nuance"],
    questions: [
      {
        id: "m5-q1",
        skillType: "listening",
        skillLabelEs: "Comprensión con matices",
        promptEs: "Escucha la frase y elige qué decide el hablante:",
        audioTextEn: "I'd rather hold off on that until we hear back from the team.",
        options: [
          "Prefiere esperar con esa decisión hasta recibir respuesta del equipo",
          "Quiere aprobar la compra inmediatamente sin consultar",
          "Rechaza la propuesta de manera definitiva",
        ],
        correctOption:
          "Prefiere esperar con esa decisión hasta recibir respuesta del equipo",
        explanationEs:
          "'I'd rather hold off on that' expresa preferencia cortés por esperar antes de actuar.",
      },
      {
        id: "m5-q2",
        skillType: "phrasal_verb",
        skillLabelEs: "Phrasal Verb B2",
        promptEs:
          "Al estimar un presupuesto olvidaron sumar el envío: “We didn't _____ shipping costs.”",
        options: ["factor in", "hang out", "wake up"],
        correctOption: "factor in",
        explanationEs:
          "'Factor in' significa incluir una variable o costo al hacer un cálculo.",
      },
      {
        id: "m5-q3",
        skillType: "translation",
        skillLabelEs: "Precisión léxica",
        promptEs: "¿Qué significa correctamente el adjetivo 'sensible' en inglés?",
        options: [
          "Sensato, razonable y práctico",
          "Sensible emocionalmente o delicado",
          "Sencillo y barato",
        ],
        correctOption: "Sensato, razonable y práctico",
        explanationEs:
          "'Sensible' es sensato/prudente; emocionalmente sensible se dice 'sensitive'.",
      },
      {
        id: "m5-q4",
        skillType: "context",
        skillLabelEs: "Resolución diplomática",
        promptEs:
          "Quieres tranquilizar a un cliente prometiendo resolver hoy un error de envío:",
        options: [
          "Don't worry, we'll sort out the shipping mix-up today.",
          "Relax, it broke down completely.",
          "Wait until we eventually pretend the order.",
        ],
        correctOption: "Don't worry, we'll sort out the shipping mix-up today.",
        explanationEs:
          "'Sort out' transmite eficacia práctica para resolver un inconveniente.",
      },
    ],
    practicalPrompt: {
      situationEs:
        "Te piden confirmar hoy un lanzamiento, pero prefieres esperar respuesta y recordar que no contemplaron la revisión.",
      targetMeaningEs:
        "Siendo justos, no contemplamos el tiempo extra. Preferiría esperar con esto hasta que nos respondan.",
      sampleAnswerEn:
        "To be fair, we didn't factor in the extra time, so I'd rather hold off on that until we hear back.",
      hintEs: "Combina 'To be fair', 'factor in' y 'hold off on'.",
    },
  },
  {
    month: 6,
    level: "B2",
    titleEs: "Examen final · Mes 6 (Fluidez B2)",
    passingScore: 70,
    sectionIds: ["b2-s2-negotiation"],
    questions: [
      {
        id: "m6-q1",
        skillType: "listening",
        skillLabelEs: "Negociación nativa",
        promptEs: "Escucha la pregunta y elige qué está negociando:",
        audioTextEn: "Is there any wiggle room on the timeline?",
        options: [
          "Pregunta si hay margen de flexibilidad con la fecha límite",
          "Pregunta en qué sala de reuniones se verán",
          "Pide cancelar el contrato por falta de espacio",
        ],
        correctOption:
          "Pregunta si hay margen de flexibilidad con la fecha límite",
        explanationEs:
          "'Wiggle room' significa margen flexible al negociar plazos o presupuestos.",
      },
      {
        id: "m6-q2",
        skillType: "phrasal_verb",
        skillLabelEs: "Cierre ejecutivo",
        promptEs:
          "Terminan la reunión y toca fijar acuerdos: “Let's _____ and lock in the next steps.”",
        options: ["wrap this up", "call this off", "run out of this"],
        correctOption: "wrap this up",
        explanationEs:
          "'Wrap up' es concluir ordenadamente una charla o reunión.",
      },
      {
        id: "m6-q3",
        skillType: "phrasal_verb",
        skillLabelEs: "Cancelación de planes",
        promptEs:
          "Tuvieron que cancelar el evento por lluvia: “They had to _____ the event.”",
        options: ["call off", "bring up", "set up"],
        correctOption: "call off",
        explanationEs:
          "'Call off' significa suspender o cancelar una actividad programada.",
      },
      {
        id: "m6-q4",
        skillType: "translation",
        skillLabelEs: "Expresión idiomática",
        promptEs: "¿Cuál traducción refleja con mayor naturalidad “¿Estamos alineados con los acuerdos?”?",
        options: [
          "Just to make sure we're on the same page, right?",
          "Are we in the identical line of the paper?",
          "Actually we pretend the same page.",
        ],
        correctOption: "Just to make sure we're on the same page, right?",
        explanationEs:
          "'On the same page' es la expresión natural para confirmar entendimiento común.",
      },
    ],
    practicalPrompt: {
      situationEs:
        "Un cliente pide entrega imposible para mañana: pide margen de maniobra y propón cerrar los próximos pasos.",
      targetMeaningEs:
        "¿Hay algo de margen con el plazo? Cerremos esto y dejemos fijados los próximos pasos.",
      sampleAnswerEn:
        "Is there any wiggle room on the timeline? Let's wrap this up and lock in the next steps.",
      hintEs: "Usa 'wiggle room' y 'wrap this up / lock in'.",
    },
  },
];

export interface AchievementBadge {
  id: string;
  titleEs: string;
  descriptionEs: string;
  targetLabelEs: string;
  isUnlocked: (params: {
    streakDays: number;
    xp: number;
    masteredPhrasalsCount: number;
    passedMonthsCount: number;
    practicedPhrasesCount: number;
  }) => boolean;
}

export const ACHIEVEMENT_MILESTONES: AchievementBadge[] = [
  {
    id: "ach-first-day",
    titleEs: "Primer paso dado",
    descriptionEs: "Completa tu primera práctica oral o consulta con Claire.",
    targetLabelEs: "1 día activo",
    isUnlocked: ({ streakDays, practicedPhrasesCount }) =>
      streakDays >= 1 || practicedPhrasesCount >= 1,
  },
  {
    id: "ach-week-streak",
    titleEs: "Hábito de 7 días",
    descriptionEs: "Mantén 7 días seguidos entrenando oído y voz.",
    targetLabelEs: "Racha 7 días",
    isUnlocked: ({ streakDays }) => streakDays >= 7,
  },
  {
    id: "ach-phrasal-10",
    titleEs: "Dominio de Phrasal Verbs",
    descriptionEs: "Marca 10 phrasal verbs comunes como dominados.",
    targetLabelEs: "10 phrasal verbs",
    isUnlocked: ({ masteredPhrasalsCount }) => masteredPhrasalsCount >= 10,
  },
  {
    id: "ach-month-1",
    titleEs: "Mes 1 aprobado",
    descriptionEs: "Aprueba con 70%+ el primer examen integrador mensual.",
    targetLabelEs: "Examen M1",
    isUnlocked: ({ passedMonthsCount }) => passedMonthsCount >= 1,
  },
  {
    id: "ach-midway",
    titleEs: "Mitad del plan (3 meses)",
    descriptionEs: "Aprueba al menos 3 exámenes mensuales del plan de 6 meses.",
    targetLabelEs: "3 meses aprobados",
    isUnlocked: ({ passedMonthsCount }) => passedMonthsCount >= 3,
  },
  {
    id: "ach-graduate",
    titleEs: "Meta 6 meses lograda",
    descriptionEs: "Aprueba los 6 exámenes mensuales y conversa con autonomía.",
    targetLabelEs: "6 meses aprobados",
    isUnlocked: ({ passedMonthsCount }) => passedMonthsCount >= 6,
  },
];

export function getLearnerRank(xp: number): {
  titleEs: string;
  nextRankXp: number;
} {
  if (xp < 150) return { titleEs: "Oyente inicial", nextRankXp: 150 };
  if (xp < 400) return { titleEs: "Aprendiz constante", nextRankXp: 400 };
  if (xp < 800) return { titleEs: "Hablante cotidiano", nextRankXp: 800 };
  if (xp < 1400) return { titleEs: "Conversador ágil", nextRankXp: 1400 };
  return { titleEs: "Comunicador autónomo B2", nextRankXp: 2000 };
}

export function getDailyCoachMotivation(params: {
  streakDays: number;
  todayMinutes: number;
  dailyGoalMinutes: number;
  failedSectionsCount: number;
}): { headlineEs: string; messageEs: string } {
  const { streakDays, todayMinutes, dailyGoalMinutes, failedSectionsCount } =
    params;

  if (failedSectionsCount > 0) {
    return {
      headlineEs: "Tienes una sección por recuperar",
      messageEs:
        "Reprobar un examen mensual es normal: repasa la sección marcada en Niveles y vuelve a presentarlo hoy con calma.",
    };
  }
  if (todayMinutes >= dailyGoalMinutes) {
    return {
      headlineEs: `Meta diaria cumplida (${todayMinutes} min hoy)`,
      messageEs:
        "Ya aseguraste tu hábito de hoy. Mañana bastan otros 15 minutos para que tu oído siga automatizando el inglés.",
    };
  }
  if (todayMinutes > 0) {
    const remaining = dailyGoalMinutes - todayMinutes;
    return {
      headlineEs: `Vas muy bien: te faltan ${remaining} min hoy`,
      messageEs:
        "Practica 1 frase en voz alta o domina 2 phrasal verbs para cerrar tu objetivo del día sin perder ritmo.",
    };
  }
  if (streakDays >= 2) {
    return {
      headlineEs: `Protege tu racha de ${streakDays} días`,
      messageEs:
        "No necesitas una hora: solo 15 minutos reales escuchando y hablando hoy mantienen vivo lo aprendido ayer.",
    };
  }
  return {
    headlineEs: "Empieza hoy con 15 minutos reales",
    messageEs:
      "El secreto en adultos no es estudiar perfecto, sino hablar un poco cada día. Elige una misión corta abajo.",
  };
}
