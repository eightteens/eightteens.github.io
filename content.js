// EightTeens — содержимое сайта по умолчанию.
// Тексты на трёх языках: { en, ru, kk }. Если в config.js указан SCRIPT_URL и в админке нажали
// «Опубликовать», сайт берёт содержимое из Google Drive, а этот файл служит запасным вариантом.
window.SITE_DEFAULT = {
  brand: {
    name: "EightTeens",
    number: "#00000",
    city: { en: "Aktau, Kazakhstan", ru: "Актау, Казахстан", kk: "Ақтау, Қазақстан" },
    school: { en: "NIS Aktau", ru: "НИШ Актау", kk: "НЗМ Ақтау" },
    instagram: "@eightteens_fll", instagramUrl: "https://www.instagram.com/eightteens_fll/",
    telegram: "@eightteensfll", telegramUrl: "https://t.me/eightteensfll",
    tiktok: "", tiktokUrl: "",
    email: "eightteensfll@gmail.com"
  },
  hero: {
    bg: "",
    credit: "",
    eyebrow: { en: "FIRST LEGO League Challenge · 2026–2027", ru: "FIRST LEGO League Challenge · 2026–2027", kk: "FIRST LEGO League Challenge · 2026–2027" },
    title: {
      en: "We build robots and *help plants grow in Mangystau*",
      ru: "Мы строим роботов и *помогаем растениям Мангыстау*",
      kk: "Біз робот құрастырамыз және *Маңғыстау өсімдіктеріне көмектесеміз*"
    },
    lead: {
      en: "EightTeens is an FLL Challenge team from Aktau. This season we compete in BIOGLOW with a LEGO robot, Aquajenix — a robot that delivers one portion of Hydrogenix hydrogel to the base of each plant — and a lot of Core Values.",
      ru: "EightTeens — команда FLL Challenge из Актау. В сезоне BIOGLOW мы выступаем с LEGO-роботом, проектом Aquajenix — роботом, который доставляет одну порцию гидрогеля Hydrogenix к стеблю каждого растения, — и командным духом.",
      kk: "EightTeens — Ақтаудан шыққан FLL Challenge командасы. BIOGLOW маусымында біз LEGO роботымен, Aquajenix жобасымен — Hydrogenix гидрогелінің бір порциясын әр өсімдіктің түбіне жеткізетін робот — және командалық рухпен шығамыз."
    },
    bubble: { en: "Hi! I'm Segiz, the EightTeens robot. Scroll down!", ru: "Привет! Я Сегиз, робот EightTeens. Листай вниз!", kk: "Сәлем! Мен Сегізбін, EightTeens роботы. Төмен түс!" }
  },
  stats: [
    { value: "8", label: { en: "team members", ru: "участников", kk: "қатысушы" } },
    { value: "300", label: { en: "our max Robot Game score", ru: "наш максимум очков по роботу", kk: "робот бойынша ең жоғары ұпайымыз" } },
    { value: "4", label: { en: "stages this season", ru: "этапа в сезоне", kk: "маусым кезеңі" } },
    { value: "1", label: { en: "goal: Nationals", ru: "цель: республика", kk: "мақсат: республика" } }
  ],
  about: {
    title: { en: "Who we are", ru: "Кто мы", kk: "Біз кімбіз" },
    items: [
      { title: { en: "A team of eight", ru: "Команда из восьми", kk: "Сегіз адамдық команда" }, text: { en: "Students of NIS Aktau who love engineering, code and the nature of our region.", ru: "Ученики НИШ Актау, которые любят инженерию, код и природу своего края.", kk: "Инженерияны, кодты және өлкесінің табиғатын жақсы көретін НЗМ Ақтау оқушылары." } },
      { title: { en: "One season, three goals", ru: "Один сезон, три цели", kk: "Бір маусым, үш мақсат" }, text: { en: "A reliable robot for the Robot Game, a real Innovation Project and Core Values in every step.", ru: "Надёжный робот для Robot Game, настоящий инновационный проект и Core Values в каждом шаге.", kk: "Robot Game үшін сенімді робот, нақты инновациялық жоба және әр қадамда Core Values." } },
      { title: { en: "Why “EightTeens”", ru: "Почему «EightTeens»", kk: "Неге «EightTeens»" }, text: { en: "Eight teenagers, one table, one mission. The name is our promise to work as one.", ru: "Восемь подростков, один стол, одна миссия. Название — наше обещание работать как одно целое.", kk: "Сегіз жасөспірім, бір үстел, бір миссия. Атауымыз — бір болып жұмыс істеуге берген уәдеміз." } }
    ]
  },
  team: {
    title: { en: "Meet the team", ru: "Наша команда", kk: "Біздің команда" },
    lead: { en: "Every member has a main role, but at the table we all help each other.", ru: "У каждого своя главная роль, но у стола мы все помогаем друг другу.", kk: "Әркімнің өз рөлі бар, бірақ үстел басында бәріміз бір-бірімізге көмектесеміз." },
    groups: [
      { id: "robot", color: "robo", name: { en: "Robot · engineering & code", ru: "Робот · конструкция и код", kk: "Робот · құрастыру және код" } },
      { id: "project", color: "bio", name: { en: "Innovation Project", ru: "Проект", kk: "Жоба" } },
      { id: "cv", color: "media", name: { en: "Core Values", ru: "Core Values", kk: "Core Values" } },
      { id: "coach", color: "coach", name: { en: "Mentor", ru: "Ментор", kk: "Тәлімгер" } }
    ],
    members: [
      { name: "Мансур Серикбаев", nameEn: "Mansur Serikbayev", group: "cv", photo: "", role: { en: "Team captain · Core Values", ru: "Капитан команды · Core Values", kk: "Команда капитаны · Core Values" }, bio: { en: "", ru: "", kk: "" } },
      { name: "Шамиль Богежанулы", nameEn: "Shamil Bogezhanuly", group: "project", photo: "", role: { en: "Innovation Project", ru: "Инновационный проект", kk: "Инновациялық жоба" }, bio: { en: "", ru: "", kk: "" } },
      { name: "Рахат Жолдаскалиев", nameEn: "Rakhat Zholdaskaliyev", group: "project", photo: "", role: { en: "Innovation Project", ru: "Инновационный проект", kk: "Инновациялық жоба" }, bio: { en: "", ru: "", kk: "" } },
      { name: "Азат Пирли", nameEn: "Azat Pirli", group: "robot", photo: "", role: { en: "Robot engineer & coder", ru: "Инженер робота и программист", kk: "Робот инженері және бағдарламашы" }, bio: { en: "", ru: "", kk: "" } },
      { name: "Нуртилек Серик", nameEn: "Nurtilek Serik", group: "robot", photo: "", role: { en: "Engineer & coder", ru: "Инженер и программист", kk: "Инженер және бағдарламашы" }, bio: { en: "", ru: "", kk: "" } },
      { name: "Ерназар Отар", nameEn: "Yernazar Otar", group: "robot", photo: "", role: { en: "Engineer & coder", ru: "Инженер и программист", kk: "Инженер және бағдарламашы" }, bio: { en: "", ru: "", kk: "" } },
      { name: "Даниал Булатбек", nameEn: "Danial Bulatbek", group: "project", also: "cv", photo: "", role: { en: "Innovation Project · Core Values", ru: "Инновационный проект · Core Values", kk: "Инновациялық жоба · Core Values" }, bio: { en: "", ru: "", kk: "" } },
      { name: "Ибрахим Хыдыркул", nameEn: "Ibrakhim Khydyrkul", group: "cv", photo: "", role: { en: "Core Values", ru: "Core Values", kk: "Core Values" }, bio: { en: "", ru: "", kk: "" } },
      { name: "Казбек Калиев", nameEn: "Kazbek Kaliyev", group: "coach", photo: "", role: { en: "Team mentor", ru: "Ментор команды", kk: "Команда тәлімгері" }, bio: { en: "", ru: "", kk: "" } }
    ]
  },
  project: {
    docOriginal: null,
    title: { en: "Innovation Project", ru: "Инновационный проект", kk: "Инновациялық жоба" },
    name: "Aquajenix",
    lead: { en: "Aquajenix is a robot that delivers one portion of the Hydrogenix hydrogel to the base of each plant. The ESP32 opens its own Wi-Fi, the robot is driven from a phone browser, and a dispenser moved by an SG90 servo releases exactly one tablet per command.", ru: "Aquajenix — робот, который доставляет одну порцию гидрогеля Hydrogenix к стеблю каждого растения. ESP32 открывает свою сеть Wi-Fi, роботом управляют из браузера телефона, а дозатор на сервоприводе SG90 по одной команде выдаёт ровно одну таблетку.", kk: "Aquajenix — Hydrogenix гидрогелінің бір порциясын әр өсімдіктің түбіне жеткізетін робот. ESP32 өз Wi-Fi желісін ашады, роботты телефон браузерінен басқарамыз, ал SG90 сервожетегімен қозғалатын дозатор бір пәрменмен дәл бір таблетка береді." },
    parts: [
      { icon: "problem", title: { en: "The problem", ru: "Проблема", kk: "Мәселе" }, text: { en: "When the gap between waterings grows, the soil dries out and the plant grows slower. Hydrogenix gel helps keep moisture in the soil, so we asked: how can a robot deliver one portion of it to the base of every plant?", ru: "Когда промежуток между поливами растягивается, почва пересыхает, и растение растёт хуже. Гель Hydrogenix помогает сохранить влагу, и мы спросили: как роботом доставить одну его порцию к стеблю каждого растения?", kk: "Суару аралығы ұзарғанда топырақ құрғап, өсімдіктің өсуі баяулайды. Hydrogenix гелі ылғалды сақтауға көмектеседі, сондықтан біз сұрақ қойдық: оның бір порциясын әр өсімдіктің түбіне роботпен қалай жеткізуге болады?" } },
      { icon: "capsule", title: { en: "Hydrogenix gel", ru: "Гель Hydrogenix", kk: "Hydrogenix гелі" }, text: { en: "Researched by NIS Aktau students K. Zhapparov and N. Zhetpisbay: corn-leaf waste is softened in water and glycerin, chopped and mixed into an agar gel (4 g per 100 ml). A dried sample regained its shape after 16 hours in water — so we use dried tablets of one size.", ru: "Его исследовали ученики НИШ Актау Қ. Жаппаров и Н. Жетпісбай: отходы листьев кукурузы размягчают в растворе воды и глицерина, измельчают и смешивают с гелем из агар-агара (4 г на 100 мл воды). Высушенный образец за 16 часов в воде вернул форму — поэтому мы используем сухие таблетки одного размера.", kk: "Оны Ақтау НЗМ оқушылары Қ. Жаппаров пен Н. Жетпісбай зерттеген: жүгері жапырағының қалдығын су мен глицерин ерітіндісінде жұмсартып, ұсақтап, агар-агар геліне (100 мл суға 4 г) қосады. Кептірілген үлгі суда 16 сағаттан кейін пішінін қайтарды — сондықтан біз бірдей өлшемді кептірілген таблеткаларды қолданамыз." } },
      { icon: "wifi", title: { en: "The robot", ru: "Робот", kk: "Робот" }, text: { en: "We are adapting a ready wheeled platform. The ESP32 opens its own Wi-Fi, the phone connects and drives the robot in a browser, no internet needed. A TB6612FNG driver runs two TT motors; an SG90 servo moves the dispenser. A 3D-printed body holds the gel container and the outlet chute.", ru: "Мы адаптируем готовую колёсную платформу. ESP32 открывает свою сеть Wi-Fi, телефон подключается к ней, а роботом управляем в браузере — интернет не нужен. Драйвер TB6612FNG управляет двумя моторами TT, сервопривод SG90 двигает дозатор. В корпусе из 3D-печати — контейнер для геля и выходной жёлоб.", kk: "Біз дайын дөңгелекті платформаны бейімдеп жатырмыз. ESP32 өз Wi-Fi желісін ашады, телефон соған қосылып, роботты браузерден басқарамыз — интернет қажет емес. TB6612FNG драйвері екі TT моторын басқарады, SG90 сервожетегі дозаторды қозғайды. 3D-баспа корпусында гель контейнері мен шығару науасы бар." } },
      { icon: "stake", title: { en: "One command — one portion", ru: "Одна команда — одна порция", kk: "Бір пәрмен — бір порция" }, text: { en: "If we simply opened a lid, several tablets could fall at once. So we propose a slider with a cell for exactly one tablet: it fills under the container, the servo moves it to the outlet, the tablet drops through the chute into the soil, and the slider returns for the next portion.", ru: "Если просто открыть крышку, может выпасть сразу несколько таблеток. Поэтому мы предлагаем сырғытпа — пластину с ячейкой ровно на одну таблетку: она наполняется под контейнером, сервопривод сдвигает её к выходному отверстию, таблетка по жёлобу падает в почву, а пластина возвращается за следующей порцией.", kk: "Қақпақты жай ашсақ, бірнеше таблетка бірден түсіп кетуі мүмкін. Сондықтан бір таблетка ғана сыятын ұяшығы бар сырғытпаны ұсынамыз: ол контейнер астында толады, сервожетек оны шығу тесігіне жылжытады, таблетка науа арқылы топыраққа түседі, ал сырғытпа келесі порцияға қайтады." } }
    ],
    facts: [
      { value: "1", label: { en: "tablet per command: the dispenser cell holds exactly one", ru: "таблетка за одну команду: в ячейке дозатора помещается ровно одна", kk: "бір пәрменге бір таблетка: дозатор ұяшығына дәл біреуі сыяды" } },
      { value: { en: "16 h", ru: "16 ч", kk: "16 сағ" }, label: { en: "for a dried gel sample to regain its shape in water (Hydrogenix research)", ru: "понадобилось сухому образцу геля, чтобы вернуть форму в воде (исследование Hydrogenix)", kk: "кепкен гель үлгісінің суда пішінін қайтаруына кетті (Hydrogenix зерттеуі)" } },
      { value: "10", label: { en: "dispenser commands in our first test: how many give exactly one tablet", ru: "команд дозатору в первом испытании: сколько из них выдадут ровно одну таблетку", kk: "дозаторға алғашқы сынақтағы пәрмен: қаншасы дәл бір таблетка береді" } },
      { value: "≈ 24 300 ₸", label: { en: "estimated cost of the prototype parts", ru: "ориентировочная стоимость деталей прототипа", kk: "прототип бөлшектерінің болжамды құны" } }
    ],
    rubricTitle: { en: "How we work on the project", ru: "Как мы работаем над проектом", kk: "Жобамен қалай жұмыс істейміз" },
    rubric: [
      { title: { en: "Identify", ru: "Identify", kk: "Identify" }, text: { en: "Plants dry out between waterings; we study the problem and the Hydrogenix research.", ru: "Растения пересыхают между поливами: изучаем проблему и исследование Hydrogenix.", kk: "Өсімдіктер суару арасында құрғайды: мәселені және Hydrogenix зерттеуін зерделейміз." } },
      { title: { en: "Design", ru: "Design", kk: "Design" }, text: { en: "Design a dispenser that gives exactly one portion and a chute that aims it at the stem.", ru: "Проектируем дозатор, который выдаёт ровно одну порцию, и жёлоб, который направляет её к стеблю.", kk: "Дәл бір порция беретін дозатор мен оны түбіне бағыттайтын науаны жобалаймыз." } },
      { title: { en: "Create", ru: "Create", kk: "Create" }, text: { en: "Adapt the wheeled platform, print the body, wire the ESP32 and write the phone remote.", ru: "Адаптируем колёсную платформу, печатаем корпус, собираем ESP32 и пишем пульт для телефона.", kk: "Дөңгелекті платформаны бейімдеп, корпусты басып, ESP32-ні жинап, телефон пультін жазамыз." } },
      { title: { en: "Iterate", ru: "Iterate", kk: "Iterate" }, text: { en: "Test: 10 dispenser commands, hitting the mark near the plant, stopping when Wi-Fi is lost.", ru: "Испытываем: 10 команд дозатору, попадание в отметку у растения, остановка при потере Wi-Fi.", kk: "Сынаймыз: дозаторға 10 пәрмен, өсімдік жанындағы белгіге түсу, Wi-Fi үзілгенде тоқтау." } },
      { title: { en: "Communicate", ru: "Communicate", kk: "Communicate" }, text: { en: "Show the robot to judges: approach the plant, stop, give a portion from the phone.", ru: "Показываем судьям: подъезжаем к растению, останавливаемся, выдаём порцию с телефона.", kk: "Төрешілерге көрсетеміз: өсімдікке жақындап, тоқтап, телефоннан порция береміз." } }
    ]
  },
  game: {
    title: { en: "Drive Aquajenix yourself", ru: "Поуправляй Aquajenix сам", kk: "Aquajenix-ті өзің басқар" },
    lead: { en: "A mini-game with our 3D model and a phone-style remote: drive up to a seedling, stop over the hole and give it one portion of gel.", ru: "Мини-игра с нашей 3D-моделью и пультом как в телефоне: подъедь к саженцу, остановись у лунки и выдай одну порцию геля.", kk: "3D-моделіміз бен телефондағыдай пульті бар шағын ойын: көшетке жақында, шұңқыр жанында тоқта да, гельдің бір порциясын бер." },
    url: "aquajenix/game.html",
    robotUrl: "aquajenix/robot.html",
    cta: { en: "Open the full 3D model, parts and documentation", ru: "Открыть полную 3D-модель, детали и документацию", kk: "Толық 3D модельді, бөлшектер мен құжаттаманы ашу" },
    note: { en: "", ru: "", kk: "" }
  },
  studio: {
    title: { en: "Route Studio — our robot software", ru: "Route Studio — наша программа для робота", kk: "Route Studio — роботқа арналған бағдарламамыз" },
    lead: { en: "We plan every run on a 3D BIOGLOW table with all 15 missions before the robot touches the real mat. The app is free for any FLL team.", ru: "Каждый заезд мы сначала прогоняем на 3D-столе BIOGLOW со всеми 15 миссиями, а уже потом на настоящем мате. Приложением может пользоваться любая команда FLL.", kk: "Әр жүрісті алдымен барлық 15 миссиясы бар BIOGLOW 3D-үстелінде сынаймыз, содан кейін ғана нағыз матта. Қосымшаны кез келген FLL командасы пайдалана алады." },
    url: "route-studio/index.html",
    features: [
      { t: { en: "3D table with missions", ru: "3D-стол с миссиями", kk: "Миссиялары бар 3D-үстел" }, d: { en: "BIOGLOW mat and LEGO models of M01–M15 with scoring points.", ru: "Мат BIOGLOW и LEGO-модели миссий M01–M15 с точками счёта.", kk: "BIOGLOW маты және ұпай нүктелері бар M01–M15 LEGO модельдері." } },
      { t: { en: "Routes and code", ru: "Маршруты и код", kk: "Маршрут және код" }, d: { en: "Click points, add actions, get Python for Pybricks or SPIKE App 3.", ru: "Ставишь точки и действия — получаешь Python для Pybricks или SPIKE App 3.", kk: "Нүкте мен әрекет қойсаң — Pybricks не SPIKE App 3 үшін Python аласың." } },
      { t: { en: "Match strategy", ru: "Стратегия матча", kk: "Матч стратегиясы" }, d: { en: "Run order, changeover time, auto-scoring and a training log.", ru: "Порядок заездов, время на смену насадок, автосчёт и журнал тренировок.", kk: "Жүрістер реті, қондырғы ауыстыру уақыты, автоесеп және жаттығу журналы." } },
      { t: { en: "LEGO robot from a photo", ru: "LEGO-робот по фото", kk: "Суреттен LEGO-робот" }, d: { en: "Take 1–3 photos of your robot and AI builds its LEGO 3D model for the table.", ru: "Сфотографируй робота — ИИ соберёт его 3D-модель из LEGO для стола.", kk: "Роботты суретке түсір — ЖИ үстелге арналған LEGO 3D моделін құрастырады." } },
      { t: { en: "Upload over Bluetooth", ru: "Загрузка по Bluetooth", kk: "Bluetooth арқылы жүктеу" }, d: { en: "Send the program to a Pybricks hub straight from Chrome or Edge.", ru: "Программа отправляется в хаб Pybricks прямо из Chrome или Edge.", kk: "Бағдарлама Chrome не Edge-тен тікелей Pybricks хабына жіберіледі." } }
    ]
  },
  robot: {
    title: { en: "Our robot", ru: "Наш робот", kk: "Біздің робот" },
    name: "Robot name",
    lead: { en: "Built from LEGO Education SPIKE Prime and programmed in Python with Pybricks. Every run is planned in our own app, FLL Route Studio, where a 3D model of this robot built from its photos already stands on the table.", ru: "Собран из LEGO Education SPIKE Prime и запрограммирован на Python (Pybricks). Каждый заезд мы планируем в своём приложении FLL Route Studio: там на столе уже стоит 3D-модель этого робота, собранная по фото.", kk: "LEGO Education SPIKE Prime-нан құрастырылып, Python (Pybricks) тілінде бағдарламаланған. Әр жүрісті өз қосымшамыз FLL Route Studio-да жоспарлаймыз: онда үстелде осы роботтың фото бойынша жасалған 3D-моделі тұр." },
    specs: [
      { k: { en: "Hub", ru: "Хаб", kk: "Хаб" }, v: { en: "SPIKE Prime", ru: "SPIKE Prime", kk: "SPIKE Prime" } },
      { k: { en: "Drive", ru: "Привод", kk: "Жетек" }, v: { en: "2 × large motor", ru: "2 × большой мотор", kk: "2 × үлкен мотор" } },
      { k: { en: "Attachments", ru: "Насадки", kk: "Қондырғылар" }, v: { en: "front gripper on a gear, side probe; quick swap", ru: "захват спереди на шестерне, боковая ось-щуп; быстрая смена", kk: "алдыңғы тісті ұстағыш, бүйірлік ось; жылдам ауыстыру" } },
      { k: { en: "Sensors", ru: "Датчики", kk: "Датчиктер" }, v: { en: "Gyro + 2 colour sensors", ru: "Гироскоп + 2 датчика цвета", kk: "Гироскоп + 2 түс датчигі" } },
      { k: { en: "Code", ru: "Код", kk: "Код" }, v: { en: "Python · Pybricks", ru: "Python · Pybricks", kk: "Python · Pybricks" } },
      { k: { en: "Size", ru: "Размер", kk: "Өлшемі" }, v: { en: "≈ 160 × 180 × 95 mm", ru: "≈ 160 × 180 × 95 мм", kk: "≈ 160 × 180 × 95 мм" } },
      { k: { en: "Wheels", ru: "Колёса", kk: "Дөңгелектер" }, v: { en: "62.4 × 20 mm, track ≈ 144 mm", ru: "62,4 × 20 мм, колея ≈ 144 мм", kk: "62,4 × 20 мм, жол ені ≈ 144 мм" } },
      { k: { en: "Runs", ru: "Заезды", kk: "Жүрістер" }, v: { en: "6 runs in 2:30", ru: "6 заездов за 2:30", kk: "2:30 ішінде 6 жүріс" } }
    ],
    best: "300",
    bestLabel: { en: "our max Robot Game score", ru: "максимум очков по роботу", kk: "робот бойынша ең жоғары ұпай" },
    photo: "images/robot-top.jpg",
    model3d: "robot3d/index.html"
  },
  season: {
    title: { en: "Season 2026–2027", ru: "Сезон 2026–2027", kk: "2026–2027 маусымы" },
    note: { en: "Dates are local (Aktau, UTC+5).", ru: "Даты по местному времени (Актау, UTC+5).", kk: "Күндер жергілікті уақыт бойынша (Ақтау, UTC+5)." },
    events: [
      { id: "scrimmage", date: "2026-10-16", end: "", time: "10:00", name: { en: "Mangystau Scrimmage", ru: "Скримидж Мангистау", kk: "Маңғыстау скримиджі" }, place: { en: "Aktau", ru: "Актау", kk: "Ақтау" }, result: { en: "", ru: "", kk: "" }, schedule: null },
      { id: "regional", date: "2026-12-05", end: "2026-12-06", time: "09:00", name: { en: "Mangystau Regional", ru: "Региональный этап Мангистау", kk: "Маңғыстау облыстық кезеңі" }, place: { en: "Aktau", ru: "Актау", kk: "Ақтау" }, result: { en: "", ru: "", kk: "" }, schedule: { url: "docs/mangystau-regional-2026.pdf", name: "Mangystau-FIRST-Regional-2026.pdf" },
        photos: [{ src: "images/regional-2026-opening.jpg", caption: { en: "Opening ceremony", ru: "Открытие этапа", kk: "Ашылу салтанаты" } }, { src: "images/aquajenix-product.jpg", caption: { en: "Our product: dried Hydrogenix gel in portions", ru: "Наш продукт: высушенный гель Hydrogenix в порциях", kk: "Біздің өнім: порциядағы кептірілген Hydrogenix гелі" } }],
        mine: { pit: "6", team: "8Teens", items: [
          { date: "2026-12-05", from: "09:00", to: "10:00", what: { en: "Registration and pit setup · pit 6", ru: "Регистрация и подготовка пита · пит №6", kk: "Тіркеу және питті дайындау · №6 пит" }, where: { en: "", ru: "", kk: "" } },
          { date: "2026-12-05", from: "10:00", to: "11:00", what: { en: "Opening ceremony", ru: "Открытие", kk: "Ашылу салтанаты" }, where: { en: "", ru: "", kk: "" } },
          { date: "2026-12-05", from: "11:20", to: "11:30", what: { en: "Practice match", ru: "Тренировочный матч", kk: "Дайындық матчы" }, where: { en: "Table 3", ru: "Поле 3", kk: "3-алаң" } },
          { date: "2026-12-05", from: "14:10", to: "14:20", what: { en: "Official match 1", ru: "1-й официальный матч", kk: "1-ресми матч" }, where: { en: "Table 4", ru: "Поле 4", kk: "4-алаң" } },
          { date: "2026-12-05", from: "16:00", to: "16:40", what: { en: "Judging: innovation project", ru: "Судейство: защита проекта", kk: "Төрешілер: жоба қорғау" }, where: { en: "Room 2 · classroom 218", ru: "Комната 2 · каб. 218", kk: "2-бөлме · 218 каб." } },
          { date: "2026-12-06", from: "11:40", to: "11:50", what: { en: "Official match 2", ru: "2-й официальный матч", kk: "2-ресми матч" }, where: { en: "Table 2", ru: "Поле 2", kk: "2-алаң" } },
          { date: "2026-12-06", from: "14:30", to: "14:40", what: { en: "Official match 3", ru: "3-й официальный матч", kk: "3-ресми матч" }, where: { en: "Table 1", ru: "Поле 1", kk: "1-алаң" } },
          { date: "2026-12-06", from: "17:00", to: "", what: { en: "Awards and closing ceremony", ru: "Награждение и закрытие", kk: "Марапаттау және жабылу" }, where: { en: "", ru: "", kk: "" } }
        ] } },
      { id: "batys", date: "2027-01-16", end: "2027-01-17", time: "09:00", name: { en: "Batys Qualifier", ru: "Квалификация Batys", kk: "Batys іріктеуі" }, place: { en: "Aktobe", ru: "Актобе", kk: "Ақтөбе" }, result: { en: "", ru: "", kk: "" }, schedule: null },
      { id: "national", date: "2027-02-01", end: "", time: "09:00", approx: true, name: { en: "National Championship", ru: "Республиканский этап", kk: "Республикалық кезең" }, place: { en: "Astana", ru: "Астана", kk: "Астана" }, result: { en: "", ru: "", kk: "" }, schedule: null }
    ]
  },
  shop: {
    title: { en: "Shop", ru: "Магазин", kk: "Дүкен" },
    lead: { en: "Robot models, build guides, stickers and FLL merch from our team. Digital files arrive by email.", ru: "Модели роботов, инструкции, стикеры и мерч от нашей команды. Цифровые файлы приходят на почту.", kk: "Робот модельдері, нұсқаулықтар, стикерлер және командамыздың мерчі. Цифрлық файлдар поштаға келеді." },
    currency: "₸",
    payUrl: "",
    payNote: { en: "We will send payment details to your email. After payment, the files come in a separate email.", ru: "Реквизиты для оплаты пришлём на почту. После оплаты файлы придут отдельным письмом.", kk: "Төлем деректемелерін поштаға жібереміз. Төлемнен кейін файлдар бөлек хатпен келеді." },
    products: [
      { id: "aquajenix-3d", cat: "model", digital: true, price: 3000, img: "", name: { en: "Aquajenix 3D model", ru: "3D-модель Aquajenix", kk: "Aquajenix 3D-моделі" }, desc: { en: "GLB of our robot with the one-portion dispenser and chute.", ru: "GLB нашего робота с дозатором «одна команда — одна порция» и жёлобом.", kk: "«Бір пәрмен — бір порция» дозаторы мен науасы бар роботымыздың GLB файлы." }, file: null },
      { id: "robot-guide", cat: "guide", digital: true, price: 2500, img: "", name: { en: "Robot build guide", ru: "Инструкция по сборке робота", kk: "Робот құрастыру нұсқаулығы" }, desc: { en: "Step-by-step PDF for our SPIKE Prime base robot.", ru: "Пошаговый PDF для нашей базы на SPIKE Prime.", kk: "SPIKE Prime базамызға арналған қадамдық PDF." }, file: null },
      { id: "route-pack", cat: "guide", digital: true, price: 0, img: "", name: { en: "Route Studio starter pack", ru: "Стартовый набор Route Studio", kk: "Route Studio бастапқы жинағы" }, desc: { en: "Example routes and a quick guide. Free.", ru: "Примеры маршрутов и короткая инструкция. Бесплатно.", kk: "Маршрут мысалдары мен қысқа нұсқаулық. Тегін." }, file: null },
      { id: "stickers", cat: "stickers", digital: true, price: 990, img: "", name: { en: "EightTeens sticker pack", ru: "Стикерпак EightTeens", kk: "EightTeens стикерпагы" }, desc: { en: "Telegram stickers and print-ready PNGs.", ru: "Стикеры для Telegram и PNG для печати.", kk: "Telegram стикерлері және басып шығаруға арналған PNG." }, file: null },
      { id: "tshirt", cat: "merch", digital: false, price: 7000, img: "", name: { en: "EightTeens T-shirt", ru: "Футболка EightTeens", kk: "EightTeens футболкасы" }, desc: { en: "T-shirt with the EightTeens fox. Pick-up in Aktau.", ru: "Футболка с лисой EightTeens. Самовывоз в Актау.", kk: "EightTeens түлкісі бар футболка. Ақтауда өзі алып кету." }, file: null }
    ]
  },
  first: {
    title: { en: "Other FIRST categories", ru: "Другие категории FIRST", kk: "Басқа FIRST санаттары" },
    lead: { en: "This site is about our FLL Challenge team. We are building a separate site about all FIRST programs.", ru: "Этот сайт — про нашу команду FLL Challenge. Мы готовим отдельный сайт обо всех программах FIRST.", kk: "Бұл сайт — FLL Challenge командамыз туралы. Барлық FIRST бағдарламалары туралы жеке сайт дайындап жатырмыз." },
    url: "",
    items: [
      { code: "FLL Explore", name: { en: "Ages 6–10", ru: "6–10 лет", kk: "6–10 жас" }, text: { en: "Learning through play with LEGO models.", ru: "Знакомство с инженерией через игру и модели LEGO.", kk: "LEGO модельдерімен ойын арқылы инженерияға кіріспе." } },
      { code: "FLL Challenge", name: { en: "Ages 9–16", ru: "9–16 лет", kk: "9–16 жас" }, text: { en: "Our category: robot game, innovation project and Core Values.", ru: "Наша категория: робот, инновационный проект и Core Values.", kk: "Біздің санат: робот, инновациялық жоба және Core Values." }, current: true },
      { code: "FTC", name: { en: "FIRST Tech Challenge", ru: "FIRST Tech Challenge", kk: "FIRST Tech Challenge" }, text: { en: "Ages 12–18. Bigger robots built from metal kits and coded in Java.", ru: "12–18 лет. Большие роботы из металлических наборов, код на Java.", kk: "12–18 жас. Металл жинақтардан жасалған үлкен роботтар, Java коды." } },
      { code: "FRC", name: { en: "FIRST Robotics Competition", ru: "FIRST Robotics Competition", kk: "FIRST Robotics Competition" }, text: { en: "Ages 14–18. Industrial-size robots and a real engineering team.", ru: "14–18 лет. Роботы промышленного размера и настоящая инженерная команда.", kk: "14–18 жас. Өнеркәсіптік көлемдегі роботтар және нағыз инженерлік команда." } }
    ]
  },
  gallery: [
    { src: "", caption: { en: "Team photo", ru: "Фото команды", kk: "Команда суреті" } },
    { src: "images/robot-top.jpg", caption: { en: "Our SPIKE Prime robot, top view", ru: "Наш робот на SPIKE Prime, вид сверху", kk: "SPIKE Prime роботымыз, үстінен көрінісі" } },
    { src: "images/robot-attach-1.jpg", caption: { en: "Front gripper attachment at the Forest Elder (M12)", ru: "Насадка-захват спереди у «Лесного старейшины» (M12)", kk: "Алдыңғы ұстағыш қондырғы «Орман ақсақалы» жанында (M12)" } },
    { src: "images/robot-attach-2.jpg", caption: { en: "The gripper and the side probe on the BIOGLOW field", ru: "Захват и боковая ось-щуп на поле BIOGLOW", kk: "Ұстағыш пен бүйірлік ось BIOGLOW алаңында" } },
    { src: "images/robot-bottom.jpg", caption: { en: "Bottom view: drive and attachment gears", ru: "Вид снизу: привод и механизмы насадок", kk: "Астынан көрінісі: жетек және қондырғы механизмдері" } },
    { src: "images/robot-side.jpg", caption: { en: "Side view", ru: "Вид сбоку", kk: "Бүйірінен көрінісі" } },
    { src: "images/regional-2026-opening.jpg", caption: { en: "Opening of Mangystau FIRST Regional 2026, School No. 35", ru: "Открытие Mangystau FIRST Regional 2026, школа № 35", kk: "Mangystau FIRST Regional 2026 ашылуы, № 35 мектеп" } },
    { src: "images/aquajenix-product.jpg", caption: { en: "Our product: dried Hydrogenix gel packed in portions", ru: "Наш продукт: высушенный гель Hydrogenix в порциях", kk: "Біздің өнім: порцияларға бөлінген кептірілген Hydrogenix гелі" } },
    { src: "images/aquajenix-3d.jpg", caption: { en: "Aquajenix robot, 3D model", ru: "Робот Aquajenix, 3D-модель", kk: "Aquajenix роботы, 3D-модель" } },
    { src: "images/hydrogenix-gel.jpg", caption: { en: "Hydrogenix gel (photo from the original research by K. Zhapparov and N. Zhetpisbay)", ru: "Гель Hydrogenix (фото из исследования Қ. Жаппарова и Н. Жетпісбая)", kk: "Hydrogenix гелі (Қ. Жаппаров пен Н. Жетпісбайдың зерттеуінен фото)" } },
    { src: "", caption: { en: "Mangystau Scrimmage", ru: "Скримидж Мангистау", kk: "Маңғыстау скримиджі" } }
  ],
  faq: {
    title: { en: "Questions about us", ru: "Вопросы о нас", kk: "Біз туралы сұрақтар" },
    items: [
      { q: { en: "What is FIRST LEGO League Challenge?", ru: "Что такое FIRST LEGO League Challenge?", kk: "FIRST LEGO League Challenge деген не?" }, a: { en: "An international robotics program for students aged 9–16. Teams build and code a LEGO robot, solve a real-world problem and are judged on Core Values.", ru: "Международная программа по робототехнике для школьников 9–16 лет. Команды строят и программируют LEGO-робота, решают реальную проблему, а судьи оценивают и Core Values.", kk: "9–16 жастағы оқушыларға арналған халықаралық робототехника бағдарламасы. Командалар LEGO роботын құрастырып, бағдарламалайды, нақты мәселені шешеді, төрешілер Core Values-ты да бағалайды." } },
      { q: { en: "What is this season about?", ru: "О чём этот сезон?", kk: "Бұл маусым не туралы?" }, a: { en: "BIOGLOW is about biodiversity: protecting living things and the ecosystems they depend on.", ru: "BIOGLOW — про биоразнообразие: как сохранить живые организмы и экосистемы, от которых они зависят.", kk: "BIOGLOW — биоәртүрлілік туралы: тіршілік иелері мен олар тәуелді экожүйелерді қалай сақтау керек." } },
      { q: { en: "How can I help the team?", ru: "Как помочь команде?", kk: "Командаға қалай көмектесуге болады?" }, a: { en: "Become a sponsor, share expert feedback on our project or just follow us. Write to us with the form below.", ru: "Станьте спонсором, дайте экспертный отзыв о проекте или просто подпишитесь на нас. Напишите через форму ниже.", kk: "Демеуші болыңыз, жобамызға сарапшы ретінде пікір беріңіз немесе бізге жазылыңыз. Төмендегі форма арқылы жазыңыз." } },
      { q: { en: "Can other teams use FLL Route Studio?", ru: "Могут ли другие команды пользоваться FLL Route Studio?", kk: "Басқа командалар FLL Route Studio-ны қолдана ала ма?" }, a: { en: "Yes. Write to us and we will share the app and help you set it up.", ru: "Да. Напишите нам, и мы поделимся приложением и поможем его настроить.", kk: "Иә. Бізге жазыңыз, қосымшаны бөлісіп, баптауға көмектесеміз." } }
    ]
  },
  tips: {
    en: ["FLL has three parts: Robot Game, Innovation Project and Robot Design. Core Values are in all of them.", "A Robot Game match lasts 2 minutes 30 seconds.", "Mangystau gets only 130–180 mm of rain a year — one of the driest regions of Kazakhstan.", "We plan every run in 3D before we touch the robot.", "Gracious Professionalism: compete hard, but help other teams."],
    ru: ["В FLL три части: Robot Game, инновационный проект и дизайн робота. Core Values есть во всех.", "Матч Robot Game длится 2 минуты 30 секунд.", "В Мангыстау выпадает всего 130–180 мм осадков в год — это один из самых сухих регионов Казахстана.", "Каждый заезд мы сначала планируем в 3D.", "Gracious Professionalism: соревнуйся честно и помогай другим командам."],
    kk: ["FLL үш бөліктен тұрады: Robot Game, инновациялық жоба және робот дизайны. Core Values барлығында бар.", "Robot Game матчы 2 минут 30 секундқа созылады.", "Маңғыстауда жылына небәрі 130–180 мм жауын-шашын түседі — бұл Қазақстанның ең құрғақ өңірлерінің бірі.", "Әр жүрісті алдымен 3D-де жоспарлаймыз.", "Gracious Professionalism: адал жарыс, басқа командаларға көмектес."]
  },
  reviews: {
    title: { en: "Feedback wall", ru: "Стена отзывов", kk: "Пікірлер қабырғасы" },
    lead: { en: "Saw our robot or project? Leave feedback: experts, judges and other teams are welcome. Reviews appear after moderation.", ru: "Видели нашего робота или проект? Оставьте отзыв: рады экспертам, судьям и другим командам. Отзывы появляются после проверки.", kk: "Роботымызды не жобамызды көрдіңіз бе? Пікір қалдырыңыз: сарапшыларға, төрешілерге және басқа командаларға қуаныштымыз. Пікірлер тексерілгеннен кейін шығады." }
  },
  contact: {
    title: { en: "Write to us", ru: "Напишите нам", kk: "Бізге жазыңыз" },
    lead: { en: "Sponsorship, expert help, a friendly scrimmage or just a question — we read everything.", ru: "Спонсорство, помощь эксперта, товарищеская тренировка или просто вопрос — мы читаем всё.", kk: "Демеушілік, сарапшы көмегі, достық жаттығу немесе жай сұрақ — бәрін оқимыз." }
  },
  footer: {
    line1: { en: "Team EightTeens · FIRST LEGO League Challenge", ru: "Команда EightTeens · FIRST LEGO League Challenge", kk: "EightTeens командасы · FIRST LEGO League Challenge" },
    line2: { en: "NIS Aktau, Mangystau region, Kazakhstan", ru: "НИШ Актау, Мангистауская область, Казахстан", kk: "НЗМ Ақтау, Маңғыстау облысы, Қазақстан" }
  }
};

// проект сменился (TazaSu → Hydrogenix → Aquajenix): старые сохранённые тексты проекта не должны перекрывать новые
window.SITE_MIGRATE = function(c){
  if(!c || !c.project || !/^(tazasu|hydrogenix)$/i.test(String(c.project.name || "").trim())) return c;
  c = structuredClone(c);
  delete c.project; delete c.game; delete c.tips; delete c.gallery;
  if(c.hero){ delete c.hero.title; delete c.hero.lead; }
  if(c.about) delete c.about.items;
  if(c.robot){ delete c.robot.lead; delete c.robot.specs; if(!c.robot.photo) delete c.robot.photo; }
  if(c.shop && Array.isArray(c.shop.products)){
    const neu = window.SITE_DEFAULT.shop.products.find(p => p.id === "aquajenix-3d");
    c.shop.products = c.shop.products.map(p => p && (p.id === "tazasu-3d" || p.id === "hydrogenix-3d") ? Object.assign(structuredClone(neu), { price: p.price }) : p);
  }
  return c;
};

// расписание и наши выходы этапов, заданные здесь, не теряются, если в сохранённых через редактор данных их ещё нет
window.SITE_AFTER_MERGE = function(out){
  // игра и страница робота теперь переведены — старая пометка «только на русском» не нужна
  if(out.game && out.game.note && /in Russian/.test(out.game.note.en || "")) out.game.note = { en: "", ru: "", kk: "" };
  const defs = (window.SITE_DEFAULT.season && window.SITE_DEFAULT.season.events) || [];
  ((out.season && out.season.events) || []).forEach((e, i) => {
    const d = defs.find(x => x.id && x.id === e.id) || (!e.id && defs[i] && defs[i].date === e.date ? defs[i] : null);
    if(!d) return;
    if(!e.id) e.id = d.id;
    if(!(e.schedule && e.schedule.url) && d.schedule) e.schedule = d.schedule;
    if(d.mine) e.mine = d.mine; // наши выходы ведутся только здесь, в редакторе их нет
    if(!(e.photos && e.photos.length) && d.photos) e.photos = d.photos;
  });
  return out;
};
