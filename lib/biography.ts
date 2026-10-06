import type { Block } from "@/types/cms";

// Historia proporcionada y autorizada por la artista; traducción editorial al inglés.
const chapters = [
  [
    "identity",
    "Soy Ley Mar",
    "I am Ley Mar",
    `Mi nombre es Leydi Marcela Satizabal Campo y mi nombre artístico es Ley Mar. “Ley” representa el orden y la justicia, un valor ético y moral que consiste en dar a cada persona lo que le corresponde o pertenece, buscando la equidad, la imparcialidad y el bien común. “Mar” representa esa gran masa de agua salada que cubre la mayor parte de la superficie de la Tierra: un símbolo de profundidad, amplitud, movimiento, libertad y vida.`,
    `My name is Leydi Marcela Satizabal Campo, and my artistic name is Ley Mar. “Ley,” the Spanish word for law, represents order and justice: an ethical and moral value that means giving each person what is rightfully theirs, seeking fairness, impartiality and the common good. “Mar,” the Spanish word for sea, represents the great body of salt water that covers most of the Earth: a symbol of depth, vastness, movement, freedom and life.`,
  ],
  [
    "essence",
    "Mi esencia",
    "My essence",
    `Soy una mujer de fe, cristiana, emprendedora, optimista, perseverante y luchadora. Soy una mujer natural y auténtica, con virtudes, errores y sueños. Me considero clásica y bonita ☺️; disfruto cuidarme, sentirme bien conmigo misma y expresar mi feminidad.\n\nMe gusta cantar, bailar y ser feliz. También disfruto ser DJ, compartir la música y ver sonreír a las personas 😊😉🎵. Para mí, la música y la alegría son formas de conectar con los demás, transmitir emociones y crear momentos especiales.`,
    `I am a Christian woman of faith, an entrepreneur, an optimist, and someone who perseveres and keeps going. I am natural and authentic, with strengths, mistakes and dreams. I see myself as classic and beautiful ☺️; I enjoy taking care of myself, feeling good about who I am and expressing my femininity.\n\nI love singing, dancing and being happy. I also enjoy being a DJ, sharing music and seeing people smile 😊😉🎵. For me, music and joy are ways to connect with others, convey emotions and create special moments.`,
  ],
  [
    "faith",
    "Mi historia y mi fe",
    "My story and my faith",
    `Durante mi etapa escolar era indisciplinada y, en ocasiones, perdía materias. Incluso podía perder el descanso. En ese momento, muchas personas no comprendían que yo veía el mundo de una manera diferente. También fui víctima de bullying y abuso, experiencias que dejaron huellas en mi vida. Sin embargo, he decidido entregar todo mi dolor a Dios. Él me brinda dirección y discernimiento para cada decisión que tomo.\n\nEn mi camino cuento con el apoyo y los consejos de mis pastores, mis padres, mis hermanos, mis sobrinos y mis amigos. También procuro aprender de cada persona con la que interactúo, porque creo que todos podemos enseñarnos algo y aportar a nuestro crecimiento.`,
    `During my school years, I struggled with discipline and sometimes failed subjects. I could even lose my recess time. Back then, many people did not understand that I saw the world differently. I was also a victim of bullying and abuse, experiences that left their mark on my life. Yet I have chosen to entrust all my pain to God. He gives me direction and discernment in every decision I make.\n\nAlong my journey, I have the support and guidance of my pastors, my parents, my siblings, my nieces and nephews, and my friends. I also try to learn from everyone I meet, because I believe we can all teach one another something and help each other grow.`,
  ],
  [
    "service",
    "Crear, emprender y servir",
    "Create, build and serve",
    `Mi fe me inspira a ayudar a las personas más vulnerables y a defender los derechos humanos. Amo la música, a mi familia y a la naturaleza. Deseo contribuir a la protección del medioambiente y al bienestar de los niños, los jóvenes, los adultos y los adultos mayores.\n\nMe identifico con los valores de Home Depot: cuidar a las personas, brindar un excelente servicio al cliente, construir relaciones sólidas, mantener el espíritu emprendedor, respetar a todos, hacer lo correcto, retribuir a la comunidad y crear valor para los accionistas. Busco llevar estos principios a mi vida y a mis proyectos con integridad y responsabilidad.\n\nAunque algunas personas me han hecho daño, elijo perdonar. También reconozco mis propios errores, pido perdón y procuro reparar con acciones el daño que haya podido causar. De los errores se aprende; solo Dios es perfecto.`,
    `My faith inspires me to help the most vulnerable and defend human rights. I love music, my family and nature. I want to contribute to protecting the environment and supporting the well-being of children, young people, adults and older adults.\n\nI identify with Home Depot’s values: taking care of people, providing excellent customer service, building strong relationships, keeping an entrepreneurial spirit, respecting everyone, doing the right thing, giving back to the community and creating shareholder value. I seek to bring these principles into my life and my projects with integrity and responsibility.\n\nAlthough some people have hurt me, I choose forgiveness. I also acknowledge my own mistakes, ask for forgiveness and try to make amends through actions for any harm I may have caused. We learn from our mistakes; only God is perfect.`,
  ],
  [
    "wellbeing",
    "Tómate tu tiempo",
    "Take your time",
    `Para mí, cuidarme significa atender mi bienestar espiritual, mental, emocional, físico y social. Valoro nuestro cuerpo y la importancia de ser conscientes de lo que ingerimos, descansar y cultivar hábitos que nos ayuden a sentirnos bien y vivir con mayor tranquilidad.\n\nUna frase que me representa es: “Tómate tu tiempo”. Creo en disfrutar el aquí y el ahora. Me preocupa que la prisa y el uso excesivo de lo digital nos lleven a vivir en automático, desconectados de nosotros mismos y de quienes tenemos cerca. Valoro la tecnología, pero creo en utilizarla con mesura y equilibrio, haciendo pausas para respirar, conversar, disfrutar la naturaleza y cuidar nuestra salud.`,
    `For me, taking care of myself means tending to my spiritual, mental, emotional, physical and social well-being. I value our bodies and the importance of being mindful of what we consume, resting and cultivating habits that help us feel good and live more peacefully.\n\nA phrase that represents me is: “Take your time.” I believe in enjoying the here and now. I worry that rushing and excessive use of digital technology can lead us to live on autopilot, disconnected from ourselves and those around us. I value technology, but I believe in using it with moderation and balance, taking breaks to breathe, talk, enjoy nature and look after our health.`,
  ],
  [
    "saty",
    "De Saty a SATY PRODUCTIONS",
    "From Saty to SATY PRODUCTIONS",
    `Me gustan las finanzas. De niña era algo dispersa, conversadora y disfrutaba compartir con mis compañeras. Ellas me llamaban “Saty” por mi apellido paterno. Ese apodo forma parte de mi historia y hoy da nombre a mi empresa: SATY PRODUCTIONS LLC, Texas, USA.\n\nQuiero que mi historia muestre a una mujer que sigue aprendiendo, que encuentra fuerza en su fe y que desea emprender, crear y servir sin perder su esencia. Como Ley Mar, deseo unir el significado de la justicia y la inmensidad del mar: vivir con orden, defender la equidad, actuar con integridad y mantener un corazón amplio, profundo y dispuesto a servir.`,
    `I like finance. As a child, I was a little easily distracted and talkative, and I enjoyed spending time with my classmates. They called me “Saty” after my paternal surname. That nickname is part of my story and now gives its name to my company: SATY PRODUCTIONS LLC, Texas, USA.\n\nI want my story to show a woman who keeps learning, finds strength in her faith and wants to build, create and serve without losing her essence. As Ley Mar, I want to bring together the meaning of justice and the vastness of the sea: to live with order, stand for fairness, act with integrity and keep a heart that is open, deep and ready to serve.`,
  ],
];
const paragraphs = (text: string) =>
  text
    .split("\n\n")
    .map((p) => `<p>${p}</p>`)
    .join("");
export const biographySections: Block[] = chapters.map(
  ([id, title, title_en, es, en]) => ({
    id: `biography-${id}`,
    type: "rich_text",
    enabled: true,
    content: {
      admin_label: title,
      title,
      title_en,
      body: paragraphs(es),
      body_en: paragraphs(en),
    },
    styles: { alignment: "left", padding: 56 },
  }),
);
export const biographyIntro = {
  title: "Música, fe y un corazón dispuesto a servir.",
  title_en: "Music, faith and a heart ready to serve.",
  eyebrow: "LEY MAR",
  body: "<p>Soy Leydi Marcela Satizabal Campo, Ley Mar. Soy una mujer de fe, emprendedora y auténtica. Me gusta cantar, bailar, ser DJ y compartir la alegría de la música.</p><p>Mi historia une la justicia de la ley con la profundidad y la libertad del mar. Quiero crear, emprender y servir sin perder mi esencia.</p>",
  body_en:
    "<p>I am Leydi Marcela Satizabal Campo, Ley Mar. I am a woman of faith, an entrepreneur and an authentic person. I love singing, dancing, being a DJ and sharing the joy of music.</p><p>My story brings together the justice of law and the depth and freedom of the sea. I want to create, build and serve without losing my essence.</p>",
  image: "/brand/leymar-portrait.png",
  alt: "Ley Mar con su micrófono",
  alt_en: "Ley Mar holding her microphone",
  cta_label: "CONOCE MI HISTORIA",
  cta_label_en: "READ MY STORY",
  cta_url: "/leymar",
};
export const biographyQuote = {
  title: "Tómate tu tiempo",
  title_en: "Take your time",
  subtitle: "Ley Mar · Disfruta el aquí y el ahora.",
  subtitle_en: "Ley Mar · Enjoy the here and now.",
};
export const biographySeo = {
  seo_title: "Ley Mar · Mi historia",
  seo_title_en: "Ley Mar · My story",
  seo_description:
    "Conoce a Leydi Marcela Satizabal Campo: Ley Mar. Música, fe, emprendimiento y una vida guiada por la justicia, la autenticidad y el servicio.",
  seo_description_en:
    "Meet Leydi Marcela Satizabal Campo: Ley Mar. Music, faith, entrepreneurship and a life guided by justice, authenticity and service.",
};
