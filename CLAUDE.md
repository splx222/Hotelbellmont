# CLAUDE.md — HOTEL BELLMONT («НЕ СМОТРИ НА ПОТОЛОК»)

> «НЕ СМОТРИ НА ПОТОЛОК»  
> **SURVIVAL HORROR · CREATURE HORROR · ПСИХОЛОГИЧЕСКИЙ УЖАС**  
> «Они не живут в темноте. Они живут там, куда ты никогда не смотришь».  

The complete brief for the game: the owner's concept, the whole script, every creature line, document and sign, the build specs, and the development phases. It stands alone.

**Building something? Go to part G first.** Each phase there names the exact sections it needs. Read those and leave the rest.

# PART A. START HERE

## A1. How to read this file

### Contents

Line numbers are correct for this version. After any edit, find a section with a search for its heading, for example `^## C1`.

| Section | Lines |
|---|---|
| **PART A. START HERE** | |
| A1. How to read this file | 13–111 |
| A2. Decisions and working rules | 112–147 |
| A3. What this game is | 148–257 |
| A4. Story key, open questions, weak spots | 258–343 |
| **PART B. THE HOTEL** | |
| B1. The hotel and its floors | 346–416 |
| B2. Map plan, floor by floor | 417–451 |
| B3. Routes, keys and progress | 452–470 |
| B4. What really happened | 471–507 |
| B5. Characters | 508–542 |
| **PART C. HOW IT PLAYS** | |
| C1. The map | 545–667 |
| C2. Field notes on the creatures | 668–711 |
| C3. Exploring rooms | 712–810 |
| C4. Inventory and tools | 811–862 |
| C5. Encounters and consequences | 863–947 |
| C6. The body | 948–998 |
| C7. Noise, hiding, the original mechanics table | 999–1032 |
| C8. Safe places that stop being safe | 1033–1066 |
| C9. Events and small changes | 1067–1119 |
| C10. Dialogue, silence and companions | 1120–1172 |
| C11. Saving and settings | 1173–1182 |
| **PART D. THE CREATURES** | |
| D1. The Guest («Постоялец»): body | 1185–1265 |
| D2. The Guest: movement and sound | 1266–1292 |
| D3. The Guest: behaviour | 1293–1407 |
| D4. The ceiling | 1408–1483 |
| D5. The other creatures: rules, and Слушатель | 1484–1534 |
| D6. Дежурный (the Duty) | 1535–1567 |
| D7. Мать (the Mother) | 1568–1609 |
| D8. Creature lines for free use | 1610–1725 |
| **PART E. THE SCRIPT** | |
| E1. Opening and Prologue | 1743–2016 |
| E2. Глава 1. Первые признаки | 2017–2265 |
| E3. Глава 2. Жилой сектор | 2266–2460 |
| E4. Глава 3. Обслуживание | 2461–2664 |
| E5. Глава 4. Бассейн | 2665–2849 |
| E6. Floor 7: room 713 | 2850–2914 |
| E7. Глава 5. Служебные помещения | 2915–3080 |
| E8. Глава 6. Нулевой этаж | 3081–3322 |
| E9. Финал | 3323–3465 |
| E10. Optional places between the scenes | 3466–3540 |
| E11. Extra lines for the team | 3541–3581 |
| E12. Documents, signs, screens | 3582–3703 |
| **PART F. LOOK, SOUND, TECH** | |
| F1. PS2 graphics | 3706–3779 |
| F2. Models | 3780–3808 |
| F3. Free sources (checked December 2026) | 3809–3834 |
| F4. Voices | 3835–3886 |
| F5. Sound | 3887–3912 |
| F6. Reuse and lessons from The Third Voice | 3913–3948 |
| F7. Tech | 3949–4002 |
| **PART G. DEVELOPMENT PHASES** | |
| G1. How the phases work | 4005–4037 |
| G2. The phases | 4038–4171 |
| G3. Which phase uses which section | 4172–4233 |
| G4. If it gets too big | 4234–4243 |
| G5. Done checks for the whole game | 4244–4267 |
| G6. Adding new material | 4268–4287 |
| **PART H. ARCHIVE** | |
| H1. The first full script, scenes 1 to 21 | 4296–4782 |
| H2. First concept: parts that no longer hold | 4783–4852 |

### Whose words are whose

| Looks like | What it is | May you change it? |
|---|---|---|
| Text in a quote block (`>`), no tag | **The owner's text, verbatim** | **No.** Never rewrite, shorten or "improve" it |
| `[ДОБАВЛЕНО]` | A Russian line or document added to fill a gap | Yes, if the owner agrees |
| `[ADDED]`, and everything under "Build spec" or "Build notes" | Design details and numbers the owner's text doesn't give | Yes. Tune freely |
| `[PROPOSAL Qn]` | An answer to an open story question in A4 | The owner decides |
| `[CARRIED OVER]` | Decided for The Third Voice, probably wanted here too | Easy to change |

In script blocks, a speaker and the line are joined: `**Сара:** — Текст.` A second paragraph by the same speaker follows on the next line. Nothing else was changed.

### Which text wins

The owner wrote this story in four steps. Later steps win over earlier ones.

| Rank | Layer | Where it is now |
|---|---|---|
| **1** | **Extended script** (scenes 0.1 to 7.3, with conditions and variants) and the new opening | Part E. **This is the game** |
| **2** | **Updated concept**: exploration, the changing map, consequences instead of chases. And the English gameplay list | Parts A and C, floor table in B1 |
| **3** | **First full script** (scenes 1 to 21) | Pieces the extended script lacks are placed in part E and marked "From the first full script". The rest is in H1 with a status for each scene |
| **4** | **First concept** («Не смотри на потолок») | Creature design and behaviour stay in part D. Its big scenes stay in the game (E5 to E10). Parts that no longer hold are in H2 |

**Nothing in part H is built** unless part E names it.

---

## A2. Decisions and working rules

| Topic | Decision | From |
|---|---|---|
| Main gameplay | **Exploring the hotel.** The map is the main tool | Owner |
| Creatures | Real and physical. They create situations, they don't just chase | Owner |
| Chases | Rare and not required. One big chase in the whole game (scene 6.7) | Owner |
| Hiding | Possible, never required | Owner |
| Being found | Consequences, not a trip back to a checkpoint | Owner |
| Fighting | None. The Guest is studied and never fully understood | Owner |
| No hunger, thirst or complicated crafting | | Owner |
| Platform | An HTML game in the browser | Owner |
| Graphics | PS2-inspired (F1). Not the PSX look of The Third Voice | Owner |
| Language | **All story text in Russian.** Signs, screens and printed forms that the owner wrote in English stay in English | Owner |
| Order of work | The owner's order of phases (part G) | Owner |
| View | First person | `[CARRIED OVER]` |
| Computer | Windows laptop, RTX 3050 Ti, 60 FPS in Chrome or Edge | `[CARRIED OVER]` |
| Tools | Claude Code on that PC, Blender MCP, Sculta MCP | `[CARRIED OVER]` |
| Assets | Free only ($0) | `[CARRIED OVER]` |
| Voices | The owner's ElevenLabs account. Ask before spending credits | `[CARRIED OVER]` |
| Use | Personal project | `[CARRIED OVER]` |
| Length | 5 to 7 hours for a player who explores, about 3 for one who doesn't | `[ADDED]` |

**Working rules**

- **Finish a phase before starting the next** (part G). Ideas for later phases go into `docs/later.md`.
- **The story text is fixed**, for subtitles and voices alike.
- **Keep the game runnable** after every change, from the title and from any scene (`?scene=3.4`).
- **Lamps off means black**, only the flashlight shows anything (the owner's wish, 25 Dec 2026). With a lamp or the flashlight on, everything is readable. Light from the corridor falls in through an open door and under a shut one, and many rooms start with the lamps off (his next wish, the same day).
- **Log** decisions in `docs/decisions.md` and every downloaded asset in `ASSET_CREDITS.md`.
- **Never pay, never create accounts, never spend ElevenLabs credits without asking.**

**Preferences from The Third Voice** `[CARRIED OVER]`: hands and items stay out of view while walking · no gasp from the hero after scares · C toggles crouch · every room has a purpose · corridors bend, and doors don't face each other in two neat rows · the game also starts by double-clicking `index.html` · no folder holds more than 25 MB of its own files.

---

## A3. What this game is

### The philosophy (updated concept)

> Вот теперь я понимаю, в каком направлении стоит развивать игру. И я согласен с обоими предложениями.  
> Я бы даже немного изменил саму философию геймплея: это должна быть игра об исследовании места, в котором присутствует нечто ужасное, а не игра о постоянном спасении от монстра.  
> Игрок должен бояться исследовать следующий этаж, но при этом хотеть узнать, что там находится.  
> Давай обновим концепцию.  

> **Итоговая концепция после изменений**  
> Я бы закрепил следующие решения:  

| Элемент | Новое направление |
|---|---|
| Основной геймплей | Исследование отеля |
| Карта | Детальная интерактивная схема этажей |
| Монстры | Реальные, физически существующие существа |
| Погони | Редкие, необязательные для основного геймплея |
| Прятки | Не являются обязательной механикой |
| Смерть | Не должна постоянно отправлять игрока назад |
| Опасность | Встречи, ранения, неожиданные события |
| Прогресс | Новые помещения, инструменты, знания |
| Атмосфера | Постоянное ощущение присутствия чего-то рядом |
| Основной страх | Неизвестность, непосредственный контакт с существами и непредсказуемые события |

> Моя главная рекомендация: не делать из Постояльца противника, которого игрок должен победить. Пусть он остаётся существом, которое игрок постепенно изучает, но никогда полностью не понимает.  

### The rhythm of play

> **7. Самое главное — темп игры**  
> Я бы построил игровой процесс примерно так:  
> **Пример игрового цикла**  
>
> * Получение информации
>
> Игрок находит новую часть схемы или документ.  
>
> * Планирование
>
> Изучает карту, выбирает маршрут и необходимые инструменты.  
>
> * Исследование
>
> Посещает новые помещения, ищет предметы и раскрывает историю.  
>
> * Необычное событие
>
> Сталкивается с существом, аномалией или пугающим событием.  
>
> * Последствия
>
> Получает новую информацию, предметы или повреждения.  
>
> * Возвращение
>
> Обновляет карту и планирует следующее исследование.  
> При этом не нужно заставлять игрока постоянно возвращаться на базу. Это просто естественный ритм исследования.  

The same loop from the English gameplay list:

> **The main gameplay loop**  
>
> **1. Choose a destination**  
> Check the map, objectives and available equipment.  
>
> **2. Explore**  
> Search rooms, inspect objects and discover new locations.  
>
> **3. Encounter something unusual**  
> A creature, anomaly, sound or unexpected discovery.  
>
> **4. React and investigate**  
> Avoid danger, find another route or investigate further.  
>
> **5. Make progress**  
> Find information, unlock areas and understand more about Bellmont.  

### The main idea of the gameplay list

> For HOTEL BELLMONT, I would make exploration the main gameplay experience. But simply walking through corridors and opening doors won’t be enough. The player should constantly have reasons to investigate, interact with the environment and make decisions.  
> Here are the main gameplay possibilities I’d include.  

> The ultimate goal should be to make the player curious enough to explore, but uncomfortable enough to regret doing it.  

### What stays from the first concept

> Тогда меняем всё. И на этот раз я не буду пытаться сделать хоррор страшным исключительно за счёт философии и загадок.  
> Ты прав: в предыдущих концепциях практически не было непосредственной угрозы. Не было существа, от которого хочется убежать, не было ощущения, что за тобой охотятся, и не было сцен, после которых не хочется поворачиваться к двери.  
> Я предлагаю сделать настоящий survival horror с физически существующим чудовищем, но не очередного демона, зомби или человека с деформированным лицом.  
> Монстр должен быть настолько необычным, чтобы игрок боялся не только встретить его, но и обнаружить признаки того, что оно уже находится рядом.  

> **Что я считаю принципиально важным**  
> Чтобы этот проект действительно работал как страшная игра, я бы установил четыре правила:  
>
> * Монстр должен быть физически убедительным. Его анимация, движения, дыхание и звуки должны вызывать отвращение и страх.
> * Нельзя постоянно показывать его. Игрок должен бояться каждого тёмного участка потолка.
> * Преследования должны быть непредсказуемыми, но честными: игрок может заметить признаки приближения и спастись.
> * Самые страшные моменты должны происходить не по расписанию, а в зависимости от поведения игрока.

**How to read this today** `[ADDED]`. "Преследования" in the third rule now means the rare dangerous moments in C5. The other three rules hold without change.

### One sentence per part

- **The hotel** is ordinary, warm and well kept. That is what is wrong with it.
- **The map** is the most useful thing the player owns, and it starts to lie.
- **The Guest** is almost always near, and almost never does anything.
- **The radio** is a friend until the player can't tell who is talking.

---

## A4. Story key, open questions, weak spots

### A4.1 Questions for the owner

The file already uses each pick, so work can start.

| # | Question | Pick used here | Shows in |
|---|---|---|---|
| **Q1** | Why is Daniel in the register for 14 October 1994, and what happened to the team? | The 1994 key, below | B4, B5, E7, E8, E9 |
| **Q2** | Which ending? There are three: the extended script's, the first full script's, and the lift with Sara from the first concept | **The extended script's** (7.1 to 7.3). The lift scene with Sara is kept as a stop on the way up (7.1a), because it holds the Guest's own voice. The third version is in H1 | E9 |
| **Q3** | Room 713 is found in the living sector (2.5), stands on floor 7 in the concept, and is Daniel's room on Floor Zero (6.5) | **The door moves.** Shut on floor 3, open on floor 7, his own on Floor Zero. That is why its number is in another typeface and there is no dust round it | E3, E6, E8 |
| **Q4** | When does the real Sara disappear? | In the 713 scene on floor 7. She is missing in Chapter 5, and the Sara who comes back in 6.1 is the Guest from her first word | E6, E8 |

### A4.2 The 1994 key `[PROPOSAL Q1]`

The owner's notes say the ending needs a clearer answer. The script already contains one. Nothing has to be rewritten: it only has to be shown a little more.

**In 1994** Thomas led a group of six: *"Я, ещё четверо человек и один исследователь"* (5.2). They were Thomas, his brother **Robert**, **Daniel Morrow**, **Elliot Gray**, a woman named **Элис Миллер** `[ДОБАВЛЕНО]` and a researcher, **доктор Хейл** `[ДОБАВЛЕНО]`. They opened B-12. Robert stayed behind the door. Daniel and Elliot stayed too, and **checked in**.

**Two men walked out who looked like Daniel and Elliot.** *"Он не копирует. Он запоминает людей."* They went home and lived for nine years without knowing what they were. They are the Daniel and Elliot of 2003. The people they were made from sleep on Floor Zero.

**Thomas knows.** He hired both of them to bring them back.

| What the script says | What it means with this key |
|---|---|
| Register: Morrow, 713, arrival 14 October 1994, occupied (7.2) | The real Daniel arrived that day and never left |
| The double: «Ты пришёл сюда раньше», «Ты просто забыл, как остался» (6.5) | He is the one who stayed |
| Elliot asleep, "сотрудник предыдущей экспедиции" (6.4) | He was in that group |
| Photograph of 14 October 1994: four people, someone else in Sara's place (6.5) | Six people, less Robert and the researcher, who were already missing. The other person is Элис Миллер |
| "Мы потеряли связь с двумя сотрудниками" (5.3) | Robert and the researcher. Four are left |
| «Трое из пяти не вернулись» (0.1) | The official papers name five, because Thomas took his own name out. Two "returned": Daniel and Elliot |
| Elliot's voice: «Какая Сара?» (4.1) | The Elliot of 1994 never met a Sara |
| The false Sara: «Мы были здесь вместе», «Ты обещал, что вернёшься» (6.6) | The hotel is speaking from its memory of Элис Миллер |
| Thomas: «Я не смог тебя спасти тогда» (6.7) | He means the Daniel of 1994 |
| «Добро пожаловать домой, Даниэль», «Я тебя помню» (1.1) | The hotel recognises its own memory |

**Sara's own story.** She is exactly who she says she is, and the only one of the four who has never been here. Элис Миллер was her mother. She has read the old report and has seen two familiar names in it. So her small talk is a test: «Ты когда-нибудь работал на подобных объектах?» (0.1), «Кстати, ты слышал про предыдущую группу?» (1.1). **The game makes the player doubt the one person who is real.**

**How the player learns it:** three short documents (N1 to N3 in E12), one page of the register (7.2), and one detail for sharp eyes: in the 1994 photograph Daniel looks exactly as old as he does now. Never explain it in speech.

### A4.3 The owner's own list of weak spots

> **Важное замечание по сценарию**  
> Это цельная первая версия, но я бы пока не считал её окончательной. Есть несколько вещей, которые стоит усилить:  
>
> * Томасу нужна полноценная сюжетная линия. Его признание о пребывании в отеле в 1994 году должно иметь реальные последствия, а не просто быть неожиданной репликой.
> * Саре нужна собственная история. Игрок должен постепенно понимать, что с ней происходит, и сомневаться в том, настоящая ли Сара находится рядом.
> * Постоялец должен говорить меньше. Его редкие фразы будут гораздо страшнее, если большую часть времени он молчит и использует голоса в неподходящих ситуациях.
> * Финалу нужна более сильная развязка. Сейчас он атмосферный, но не объясняет достаточно ясно, что произошло с командой и почему Даниэль оказался в книге регистрации за 1994 год.
>
> Следующим этапом я бы сделал расширенную версию каждого диалога: с точными условиями запуска, альтернативными репликами, паузами, звуками, поведением персонажей и вариантами, которые игрок может услышать при повторном посещении помещений. Это превратит сценарий в материал, по которому уже можно непосредственно собирать игру.  

| Weak spot | State now | Fix |
|---|---|---|
| Thomas needs a story | Mostly solved by 5.2, 5.3, 6.7 and 7.1 | Consequence `[PROPOSAL]`: he goes back to B-12 to hold the lift's power, and the register shows where he ended |
| Sara needs a story | Half solved by 6.6 | A4.2 and Q4 |
| The Guest should speak less | **Not solved.** The extended script gives it more lines, not fewer | Speech budget in D3.4. All lines stay in the file, few are heard in one playthrough |
| The ending should explain more | Half solved by 6.5 and 7.2 | A4.2 and the register page in 7.2 |

### A4.4 Clashes already settled

| Clash | Settled as |
|---|---|
| Calm start against the strange radio signal in 0.1 | The opening montage holds nothing odd. The signal comes in the last third of the drive, and Thomas explains it away |
| "У нас радио даже не подключено", after minutes of radio music | Keep it. The set really is unplugged, and a player who looks will see the loose wire. The briefing in the montage comes from a hand-held radio |
| Two floor tables | The table in B1 wins. Rooms from the first concept keep their numbers: 206 is in a small wing on floor 2 |
| "Одиннадцатый — неизвестный этаж" against Floor Zero | Both. Floor 11 is the cavity with the old lift. Floor Zero is reached only with that lift |
| "Коридор жилого сектора" in 1.7, before the player first enters the living sector in 2.1 | In 1.7 it is the corridor of the staff bunks on floor 9 |
| 1.7 and 2.4 are almost the same encounter | 1.7 can be missed. If the player saw it, 2.4 starts at «Фигура медленно поднимает одну руку» |
| Floor Zero has no electricity (first concept) but has music and a voice (extended script) | Both. The multimeter shows zero, and the speakers play |
| «Ваш номер» is 713, but the plan ends at 712 | The official count of floor 7 leaves out 713 and 714 (B1) |
| 400 guests planned, 86 rooms built | Left open on purpose. THERE ARE MORE GUESTS THAN ROOMS |
| "Девять лет" and "почти десять лет" | People round numbers. Leave it |
| English spelling of Грей | GRAY, as on his card in 6.4 |
| Headings with mixed Latin and Cyrillic letters, stray numbers | Cleaned up. No line of the game was affected |

### A4.5 Frank risks

- **This is a very large game.** Twelve floors, about 125 rooms and more than 600 spoken lines. The phases put the whole map first, which means weeks before anything is frightening. Section G1 suggests one small early test that lowers the risk.
- **The reflection trick is used too often.** Room 206, scenes 5.5, 6.6 and 7.1a all reveal the ceiling in a mirror. G4 lists the first one to cut if testers see it coming.
- **This file is long**, about 230,000 characters, because everything is in it. Claude Code loads a `CLAUDE.md` whole at the start of every session and warns above 40,000. It works, but it's slower and leaves less room for code. The parts are built so that they can be split into files any time (one per letter) without rewriting.
- **Browser sound is weak at "above".** D4.3 has the answer.
- **A lying map can feel like a bug.** C1.5 sets the rules that keep it fair.

---

# PART B. THE HOTEL

## B1. The hotel and its floors

> **1. Место действия — отель «Беллмонт»**  
> Место: остров у побережья Шотландии. Год: 2003. Локация: подземный гостиничный комплекс, построенный внутри скалы.  
> В 1968 году богатый предприниматель построил необычный отель. Он должен был принимать состоятельных гостей, желающих полностью изолироваться от внешнего мира.  
> Отель имел 11 этажей под землёй.  
> В нём находились:  
>
> * 86 гостиничных номеров.
> * Ресторан и кухня.
> * Бассейн.
> * Кинотеатр.
> * Больница для гостей.
> * Огромный технический сектор.
> * Система тоннелей внутри скалы.
> * Несколько заброшенных этажей, которые официально никогда не существовали.
>
> В 1994 году отель внезапно закрылся.  
> Без объяснений.  
> Сотрудники исчезли. Гости не вернулись домой. Владелец исчез.  
> Официальная версия — авария в системе вентиляции, после которой здание стало непригодным для проживания.  
> Но спустя девять лет отель собираются обследовать перед сносом.  

> **5. Структура исследования отеля**  
> Теперь я бы сделал каждый этаж полноценной исследовательской зоной.  

| Этаж | Основное содержание | Особенность |
|---|---|---|
| 1 | Ресепшен, лобби | Первое знакомство с отелем |
| 2 | Ресторан, кухня | Исследование бытовых помещений |
| 3 | Гостевые номера | Первые серьёзные аномалии |
| 4 | Гостевые номера | Встречи с Постояльцем |
| 5 | Больница | Медицинские записи и лечение |
| 6 | Кинотеатр, развлечения | Необычные звуковые события |
| 7 | Люксовые номера | Более активное присутствие существ |
| 8 | Бассейн | Затопленные помещения, Мать |
| 9 | Технический сектор | Электричество, вентиляция |
| 10 | Служебные помещения | История персонала |
| 11 | Неизвестный этаж | Основная тайна комплекса |

> Это не означает, что игрок обязан исследовать всё в строго заданном порядке.  
> Некоторые этажи можно будет посещать раньше, другие позже.  
> Ключи, инструменты и восстановление электричества будут открывать новые маршруты.  

**Build spec.** Floors are counted downward: 1 is the entrance level, 11 the deepest on the plan. The entrance on the surface leads straight into floor 1. The island is joined to the shore by a narrow causeway, so a car can reach it.

The 86 official rooms:

| Floor | Numbers | Count |
|---|---|---|
| 2 | 201–208 | 8 |
| 3 | 301–332 | 32 |
| 4 | 401–432 | 32 |
| 7 | 701–712, 715, 716 | 14 |

**713 and 714 are missing from the official plan.** That is what the map later gets wrong.

**Rules for every floor**

- Every room has a purpose and a reason to be where it is. A hotel guest could find the way.
- Long corridors, as the text wants, but bent, with corners that hide what comes next.
- **Every ceiling is designed**, with tiles, beams, pipes, vents, lamps and a route for the Guest (D3.3).
- Doors have an open transom of about 25 cm above them. That is how the Guest passes.
- Rooms have **false windows**: a backlit photo of sea or hills behind real glass and curtains. A hotel under the ground sold its guests a view.
- Heights: lobby 4.2 m, corridors 2.5 m, rooms 2.6 m, technical 2.1 to 2.3 m, pool 5.5 m, cavity more than 30 m.
- 1968 in every detail, 1994 on every calendar, 2003 only in what the team carries.
- The hotel is **being kept**: no dust, fresh flowers, made beds. Never explained.
- The deeper the floor, the more rock shows behind the wallpaper.

---

## B2. Map plan, floor by floor `[ADDED]`

This is the list for phase 1. "Open" rooms can be entered. All other doors exist, are numbered, and rattle. Scenes in brackets.

| Level | Rooms to build | Look | Ceiling |
|---|---|---|---|
| **Outside** | Causeway road seen from the car (0.1), forecourt, façade, main doors (0.2) | Night, rain, lit windows | – |
| **1 Reception** (14 rooms) | Entrance hall · lobby with front desk, key board, register (0.3, 3.6, 7.2, 7.3) · technical counter (0.4) · lift hall (0.5) · reading corner with armchair, lamp and computer (C8) · office behind the desk with camera screens, Elliot's post (3.6) · switchboard · cloakroom · three administration offices (Thomas) · toilets · service stairs · service lift | Walnut, brass, burgundy carpet | 4.2 m, coffered, dark in the corners |
| **2 Restaurant** (12) | Dining hall · bar · kitchen · cold store · pantry · dish room (the sound in 0.2) · dumb waiter · staff office · short wing 201–208, with **206** open (E10.1) and 203 | White tile, red velvet | Extractor hoods, hanging lamps |
| **3 Guest rooms** (11) | Ring corridor 301–332. Open: **302** (2.1), **306** (2.2), **311** (2.3), 317, 324 · linen room · housekeeping · end corridor (2.4) · **door 713** between 318 and 319 (2.5) | Mustard, orange lamps | 2.5 m, tiles, a vent every 10 m |
| **4 Guest rooms** (9) | Two joined corridors 401–432. Open: 404, **408** (C3), **412** (E10.2), **418** (an empty bed, freshly made), 421, 427 · linen room · lounge with television | Olive, water stains | As floor 3, tiles missing |
| **5 Hospital** (9) | Waiting room · ward with 8 beds · treatment room · X-ray · dispensary · doctor's office · records · isolation room with a padded ceiling · bathroom | Pale green tile, enamel | Lamps on rails |
| **6 Cinema** (8) | Foyer · auditorium, 60 seats (E10.4) · projection room · billiard room · music room · dance floor · cloakroom · toilets | Red, gold, dust in the beam | 5 m, dark, curtains |
| **7 Luxury** (9) | Corridor 701–712, 715, 716. Open: **701** (the manager's suite), 705, **711** · **713** (E6) · **714** (C1.4) · winter garden with false windows · service room · linen hatch | Deep blue, untouched | 2.8 m, stucco |
| **8 Pool** (10) | Two changing rooms · showers · **pool hall** (4.1 to 4.3, 4.5) · baths · sauna · **children's room** (4.4) · **observation room** (4.4a) · pump station · towel store | Blue-green, wet tile | 5.5 m glass panels, dark behind |
| **9 Technical** (16) | Lift hall · **lower switch room** (1.2) · **records office** with desk and phone (1.3, 1.4) · **staff rest room** (1.5) · store next to it (1.6) · bunk corridor (1.7) · monitor room (3.1, 3.5) · generator room (E10.3) · fan room · workshop · boiler room · **B-12 door** (3.2) · **B-12 corridor** (3.3) · **research archive** (3.4) · welded door at the end of B-12 · stair B | Rust, orange light, steam | 2.1 m, pipes everywhere |
| **10 Service** (12) | **Manager's office** (5.1) · recording room (5.3) · staff dining room · laundry · uniform store · dormitories · **room of standing people** (5.3a) · room of failed defences (E10.5) · **long service corridor** (5.4) · **photograph room** (5.5) · linen shaft end · tunnel door | Cream paint, worn lino | 2.3 m, patched |
| **11 Unknown** (6) | Rock tunnels that lead back into each other · old survey camp · wall of grip marks · **the cavity** with the old service lift (6.0 to 6.2) | Black rock, no light of its own | None. The roof can't be seen |
| **0** (12 variants) | Endless corridor from 6 modules · 12 bedroom variants · **418** (6.4) · **713**, a copy of Daniel's home, with the next room (6.5) · steel wall by the lift (6.6) | Almost no colour | 2.4 m, no vents |

**Ways between floors**

| Way | Stops | Notes |
|---|---|---|
| Passenger lift | 1–6, 8, 9 as they are powered. A key switch for 7. A blank plate below | That blank and the switch are why Sara asks whether floor 7 exists |
| Service lift | 1, 2, 5, 9, 10 | After midnight it doesn't always stop where it was sent (0.3) |
| Stair A | 1–6 | Walled up below 6, from the inside |
| Stair B | 8–10 | |
| Dumb waiter, linen shaft | 2 to 7, and 3, 4, 7 to 10 | Shortcuts. The Guest uses them too |
| B-12 shaft | 9 to 11 | Never open to the player |
| Tunnel | 10 to 11 | After 5.5 |
| Old service lift | 11, 0, 3, 1 | Only from 6.2 on |

---

## B3. Routes, keys and progress `[ADDED]`

The hotel opens in rings. Inside a ring the player chooses the order, as the concept asks.

| Ring | Opens | What opens it | Script |
|---|---|---|---|
| 1 | Floor 1, then floor 9 (first half) | Start of the game | 0.2 to 1.7 |
| 2 | **Floors 2, 3, 4** in any order | The lower panel, checked in 1.2, gives them light | 2.1 to 2.5, E10.1, E10.2 |
| 3 | Floor 9 (second half), B-12 | Staff card (staff office, floor 2) and a fuse (room 421) | 3.1 to 3.5, E10.3 |
| 4 | **Floors 5, 6, 8** in any order | Power from 3.2. On the way the player passes floor 1 | 3.6, 4.1 to 4.5, E10.4 |
| 5 | Floor 7 | The extra key on the front desk (C8), after 4.5 | E6 |
| 6 | Floor 10 | Key to the manager's office, in suite 701 | 5.1 to 5.5, E10.5 |
| 7 | Floor 11 | The tunnel door stands open after 5.5 | 6.0 to 6.2 |
| 8 | Floor 0, and up | A cable and a fuse for the old lift | 6.3 to 7.3 |

**Rules.** Older floors stay open until ring 8. Every ring holds at least one shortcut back to floor 1. Every needed item has two hints, one on the map and one in a document. No door needs an item the player could have used up. Nothing needed lies behind a creature that won't move.

---

## B4. What really happened

> **10. Что на самом деле произошло в отеле?**  
> Вот сюжетный поворот.  
> Отель не был построен просто внутри скалы.  
> Он был построен вокруг огромной естественной полости.  
> Во время строительства рабочие обнаружили, что некоторые тоннели имеют необычную геометрию.  
> Они возвращались в одни и те же помещения, хотя шли в разных направлениях.  
> Иногда слышали собственные голоса из закрытых комнат.  
> Владелец решил продолжить строительство.  
> Он хотел создать гостиницу, в которой люди могли бы находиться в полной изоляции.  
> Но после открытия начали происходить исчезновения.  
> Сотрудники заметили, что некоторые гости выходят из своих номеров ночью и идут к потолку.  
> Другие разговаривают с пустыми углами.  
> Некоторые утверждают, что в отеле живёт кто-то ещё.  
> Постоялец появился не сразу.  
> Сначала он просто наблюдал.  
> Затем начал изучать людей.  
> Потом научился разговаривать.  
> А затем обнаружил, что может заманивать людей, используя их собственные голоса.  
> Но самое неприятное открытие Даниэля:  
> Постоялец не проник в отель из скалы.  
> Он был здесь до того, как построили отель.  
> И гостиница была построена непосредственно вокруг его места обитания.  
> Люди сами создали для него идеальную среду.  
> Сотни закрытых комнат.  
> Длинные коридоры.  
> Вентиляционные шахты.  
> Низкие потолки.  
> И постоянный поток новых гостей.  

**The later script adds:** the hotel had a research project, BELL (3.4). The manager's diary (5.1) shows that the creature asked for new rooms. In 1994 Thomas's group opened B-12 (5.2). See A4.2.

**How the player learns it** `[ADDED]`: diary (5.1), archive (3.4), Thomas (5.2, 7.1), tape (5.3), and for the facts no script document covers, N4 to N6 in E12. The old grip marks on floor 11 run on *under* the wallpaper of the floors above: it was here first.

---

## B5. Characters

> **HOTEL BELLMONT — сценарий диалогов**  
> Год: 2003 Место: подземный отель Беллмонт, Шотландия.  
> **Основные персонажи**  
>
> * Даниэль Морроу — главный герой, инженер. Игрок управляет им.
> * Сара Миллер — исследователь, спокойная, наблюдательная, постепенно начинает замечать странности.
> * Томас Рид — руководитель экспедиции. Практичный, скептически относится к происходящему.
> * Эллиот Грей — специалист по связи и оборудованию. Нервничает, но старается сохранять чувство юмора.
> * Регистратор — сотрудник отеля. Всегда вежлив, но его поведение неестественно.
> * Постоялец, Слушатель, Дежурный и Мать — существа комплекса.

> Главный герой — инженер по имени Даниэль Морроу, которого отправляют проверить техническое состояние комплекса.  
> Он прибывает с небольшой группой из четырёх человек.  

"Небольшая группа из четырёх человек" is settled: four in all, Daniel included.

| Character | In the script | For the model and the voice `[ADDED]` |
|---|---|---|
| **Даниэль Морроу** | The player. Engineer. Asks simple questions, stays calm too long | 34, dark work jacket, canvas tool bag. Low, dry voice. Fear makes him quieter |
| **Сара Миллер** | With Daniel in Chapter 1, 2.1 and Chapter 4, otherwise on the radio. Hears and sees things first | 31, grey rain jacket, hair tied back, notebook. Warm, precise voice |
| **Томас Рид** | Only on the radio after 0.5. Avoids every question about the past until 5.2 | 52, long dark coat, reading glasses. Tired authority |
| **Эллиот Грей** | At the front desk with the cameras until 3.6. After that every "Elliot" on the radio is an imitation, except the sleeper in 6.4 | 29, headset, bright raincoat. Fast, joking, then not |
| **Регистратор** | Front desk, telephone, speakers | Ageless, perfect manners, burgundy uniform. Doesn't blink in the first part of 0.3 |
| **Дежурный** | 5.4 and events | D6. Same uniform, another man. Same politeness |
| **Человек в номере 311** | Only a voice and a shape under a blanket | Hoarse, 60 |
| **Исследователь**, voices on tapes | 3.4, 4.4, 4.4a, 5.3 | Recorded in 1973 to 1994. Tape sound |
| **Двойник** | 6.5 | Daniel's model, rested, home clothes. Same voice, no fear in it |
| **Роберт** | Never seen. Thomas's brother | The voice behind the door on the tape in 5.3, and on the phone in 1.4 `[ADDED]` |

**Sara as a companion:** since 24 Dec 2026 only until 1.2, later she waits somewhere or speaks by radio (the owner's wish). C10.3 holds for what is left. **From 6.1 she is the Guest** `[PROPOSAL Q4]`: same model, same voice. Small honest signs only: she never touches anything, leaves no wet prints, and casts a shadow a little too long.

---

# PART C. HOW IT PLAYS

## C1. The map

### C1.1 The owner's text

> **HOTEL BELLMONT — обновлённая концепция**  
>
> **1. Главная механика — схема отеля**  
> **Основная механика игры**  
> У Даниэля с самого начала есть большая техническая схема отеля.  
> Это не просто карта с обозначением положения игрока. Это полноценный инструмент исследования.  
> **Как она работает**  
> Игрок может открыть схему практически в любой момент.  
> На ней отображаются:  
>
> * Все известные этажи.
> * Номера комнат.
> * Лестницы и лифты.
> * Технические помещения.
> * Вентиляционные шахты.
> * Электрические щиты.
> * Закрытые проходы.
> * Найденные секретные помещения.
>
> Но самое интересное — схема не полностью заполнена.  
> Некоторые участки отсутствуют, некоторые обозначены как неизвестные.  
> Игрок должен самостоятельно исследовать отель и дополнять её.  
> **Система изучения помещений**  
> Каждое помещение имеет собственную отметку:  

| Обозначение | Значение |
|---|---|
| Белый | Помещение известно, но не исследовано |
| Зелёный | Полностью исследовано |
| Жёлтый | Найдены интересные объекты |
| Красный | Опасность или необычная активность |
| Серый | Доступ отсутствует |
| Чёрный | Неизвестная область |

> Игрок может ставить собственные отметки.  
> Например:  
>
> * «Слышал шаги».
> * «Нужен ключ».
> * «Возможно, вентиляция».
> * «Не возвращаться».
> * «Неизвестный голос».
>
> Это добавит исследованию личный характер.  
> **Самое интересное: схема тоже меняется**  
> В начале схема соответствует реальному зданию.  
> Но постепенно возникают несоответствия.  
> Например:  
> Игрок исследует седьмой этаж.  
> Находит комнату 713.  
> Возвращается к схеме.  
> Теперь рядом с ней обозначена комната 714.  
> Хотя раньше её не было.  
> Игрок открывает схему.  
> Комната отмечена как исследованная.  
> Но он туда никогда не заходил.  
> В другом случае игрок находит дверь, которой нет на плане.  
> После её открытия на схеме появляется новый коридор.  
> И самое неприятное: иногда схема показывает помещение, в котором игрок ещё не был, но там уже отмечено его местоположение.  
> Карта должна быть одновременно самым полезным инструментом игрока и одним из источников ужаса.  

> И ещё: я бы сделал карту одним из главных визуальных элементов игры. Представь, что игрок сидит в тёмной комнате, изучает схему с фонариком и обнаруживает, что на ней теперь обозначена комната прямо за той стеной, возле которой он сидит.  
> А потом из-за стены раздаётся три удара.  
> Это именно тот тип страха, который должен определять HOTEL BELLMONT.  

From the gameplay list:

> **5. Navigation and mapping**  
> The hotel map should be a major gameplay tool.  
>
> * Track explored rooms and floors.
> * Mark locked doors.
> * Record suspicious locations.
> * Identify electrical systems and ventilation routes.
> * Discover hidden floors and passages.
> * Notice when the map changes unexpectedly.

### C1.2 The object `[ADDED]`

A folded engineer's plan in a cardboard folder that Daniel holds in both hands. **Tab or M** opens it. The game goes on around it: the light on the paper is the flashlight, the edges of the view stay visible, sounds go on. One sheet per floor, turned like pages, and a cover sheet with the shaft and all eleven levels. Level 0 has no sheet until the player has been there.

Printed parts are black ink. What Daniel adds is pencil and coloured crayon in his handwriting. The line is hand-drawn, so a new room *looks* drawn by somebody.

### C1.3 What it does

| Function | Detail |
|---|---|
| Draws itself | A room is drawn when entered, with doors, furniture blocks, vents and panels as they are seen |
| Colours | The six states from the table above, simpler since 25 Dec 2026 (the owner's wish). A room he has been in is never white. Yellow: a drawer, a locker or anything else that holds things is still shut there, or a paper or a thing to take still lies there. Green: nothing of that is left. The map never says what it is, nor where in the room. White: known, not visited (yellow if something he read points there). Red after an encounter. Grey for a locked door. Black for unknown |
| Own marks | Click a place, pick one of the five notes from the text or type your own. Up to 60 |
| Position | A small pencil cross, only on floors where Daniel knows where he is. **It can be wrong once it starts to lie** |
| Layers | Rooms, electricity, ventilation. The last two appear when the panels and shafts are found |
| Notes page | Field notes (C2), documents, objectives in Daniel's words |

### C1.4 How it changes

The map keeps two separate records: **what is true** and **what is shown**. Only the events below may make them differ. Each happens once, only while the map is closed, and only when the player opens it again.

| ID | When | What is shown |
|---|---|---|
| MAP-1 | Scene 0.4 | A mark in room 713, gone at the next look |
| MAP-2 | After E6, on floor 7 | **714** stands beside 713. It wasn't there before |
| MAP-3 | A minute after MAP-2 | 714 is green, fully explored. Daniel has never been inside. The door exists now and opens onto a room that somebody has just left |
| MAP-4 | Floor 4, a door not on the plan | Opening it draws a new corridor. It leads back to the linen room from the other side |
| MAP-5 | Floor 6 or 8 | Daniel's cross stands in a room where he hasn't been. If he goes there, nothing is there, but the chair is warm |
| MAP-6 | Sitting in a dark room with the map open for 20 s, after Chapter 3 | A room drawn right behind the wall he is sitting against. Close the map: **three knocks** from behind it. The owner's favourite picture of the game, so give it time |
| MAP-7 | Ring 6 | Somebody else's handwriting among his notes: «Не возвращаться». He wrote no such thing |
| MAP-8 | Floor 0 | The sheet is already there, finished, dated 14 October 1994 |

### C1.5 Rules that keep a lying map fair

- Doors, stairs and lifts the player needs are always shown correctly.
- The map only *adds* or *relabels*. It never removes a real room or the player's own marks.
- Every lie comes with a small sound of paper, so an attentive player learns to listen for it.
- Objective text never lies.
- Before MAP-2, no player should doubt it. From MAP-6 on, every player should.

---

## C2. Field notes on the creatures

> **4. Новая механика — изучение поведения существ**  
> Мне кажется, это гораздо интереснее обычного стелса.  
> Игрок может изучать существ, замечать их привычки и постепенно понимать, как они себя ведут.  
> Например, Постоялец:  
>
> * Предпочитает перемещаться по потолкам.
> * Иногда возвращается в уже посещённые помещения.
> * Может долго находиться неподвижно.
> * Воспроизводит услышанные голоса.
> * Не всегда реагирует на присутствие человека.
> * Иногда появляется в местах, которые игрок уже исследовал.
>
> Игрок может вести собственные наблюдения прямо на карте.  
> Например:  
> **Полевые наблюдения**  
> **Постоялец**  
> **Обнаружено: этаж 7**  
>
> * Перемещается преимущественно по верхним поверхностям.
> * Был замечен в номерах 711 и 713.
> * Может воспроизводить голоса людей.
> * Реагирует на присутствие игрока не всегда.
> * Предпочитает тёмные помещения.
>
> Записи Даниэля. Информация получена в ходе исследования.  
> Но не все наблюдения обязательно правильные.  
> Иногда Даниэль может сделать ошибочный вывод.  
> Игра не должна сразу раскрывать все правила монстров.  

**Build spec.** One page per creature. A note appears after Daniel has seen the behaviour, in his handwriting, about 5 s later.

| Creature | Notes that are true | Notes that are wrong |
|---|---|---|
| Постоялец | The five from the text, one by one | «Боится яркого света» `[ДОБАВЛЕНО]`. It doesn't, it only avoids it when it wants to |
| Слушатель | Reacts to noise, repeats breathing | «Слепой, значит, безопасен» `[ДОБАВЛЕНО]` |
| Дежурный | Comes closer when not looked at | «Просто сотрудник» `[ДОБАВЛЕНО]`, the first note, later crossed out |
| Мать | Seen in the water where nobody stands | «Ищет ребёнка» `[ДОБАВЛЕНО]`. The tape in 4.4a says there never was one |

A wrong note is crossed out when the player sees proof, and never commented on. The game never confirms that a page is complete.

---

## C3. Exploring rooms

### C3.1 The owner's list

> **Main gameplay mechanics**  
>
> **1. Exploring rooms and environments**  
>
> * Open doors, inspect rooms and discover hidden areas.
> * Search drawers, wardrobes, desks, suitcases and cabinets.
> * Look under beds and behind furniture.
> * Discover personal belongings left by guests.
> * Find rooms that don’t match the hotel’s floor plan.
> * Notice small environmental changes when revisiting places.
>
> **2. Searching and collecting objects**  
> Not everything should be immediately useful.  
>
> * Keys and access cards.
> * Batteries and flashlight equipment.
> * Documents, letters and photographs.
> * Audio tapes and recordings.
> * Tools for repairing electrical systems.
> * Medical supplies.
> * Objects belonging to missing guests.
>
> Some objects could reveal stories, while others unlock new areas or interactions.  
>
> **3. Interacting with the environment**  
> Make the hotel physically interactive.  
>
> * Turn lights and switches on and off.
> * Operate elevators and service lifts.
> * Open and close curtains.
> * Turn on televisions and radios.
> * Use telephones.
> * Open ventilation panels.
> * Move furniture to access hidden spaces.
> * Operate machinery and electrical panels.
> * Look through keyholes and windows.
>
> Some interactions could trigger unexpected events.  
>
> **4. Investigating mysteries**  
> The player should be able to actively investigate what happened.  
>
> * Examine security camera recordings.
> * Listen to old voice recordings.
> * Read employee reports.
> * Compare photographs with actual rooms.
> * Investigate strange sounds.
> * Connect clues in a journal.
> * Discover discrepancies between maps and the physical building.
>
> Not every mystery needs an immediate explanation.  

### C3.2 Every room is worth it

> **One mechanic I’d particularly recommend**  
> Make every room feel worth investigating, even when it contains nothing useful.  
> For example, the player enters room 408:  
>
> * A suitcase is open.
> * There are clothes scattered across the floor.
> * The bathroom tap is running.
> * A hotel bill is lying on the desk.
> * The television is switched off.
>
> Nothing attacks the player. Nothing jumps out.  
> But when the player leaves and looks back, the bathroom light is now on.  
> That’s the kind of interaction I’d build the game around.  

**Build spec for every room.** Before a room counts as finished it has all five:

1. **Who was here:** one sentence about the last guest or worker, told only by objects.
2. **Something to use:** a tap, lamp, curtain, television, phone, drawer. At least three things react.
3. **Something to find, or an honest nothing.** About a third of the rooms hold something useful, a third hold a piece of a story, a third hold neither.
4. **A second state:** what is different when the player comes back (light, water, bed, chair, door).
5. **A ceiling worth a look.**

**Room 408** is the model to copy. It is on floor 4 and works exactly as in the text: open suitcase, clothes on the floor, running tap, bill on the desk, television off. On leaving and looking back, the bathroom light is on. Nothing else ever happens there.

### C3.3 Actions

| Action | Detail |
|---|---|
| Look closer | E. Object in the hands, mouse turns it. Documents show the Russian text |
| Doors | E opens. Hold E to open slowly and quietly. Lean to the keyhole with hold E on a locked door |
| Search | Drawers, wardrobes, suitcases, under beds, behind furniture. Contents are real objects, not a list |
| Switches, taps, curtains, TV, radio, phones | All work where there is power, some where there is none |
| Vents | Screwdriver, 6 s, noisy. Some hold objects, one holds a view |
| Furniture | Wardrobes and beds on castors can be pushed along marked tracks |
| Machines | Panels, pumps, projector, lift. Two or three steps each, never a riddle |
| Photographs | Hold a photograph up to the place where it was taken. If something differs, Daniel draws a circle |

**Clues** go into the notes page by themselves when two belong together (a voice on a tape and a name on a card). There is no pinboard to manage.

---

## C4. Inventory and tools

> **6. Ещё одна важная механика — инвентарь и находки**  
> Даниэль — инженер, поэтому инвентарь должен соответствовать его профессии.  
> Вместо оружия и огромного количества расходников:  
>
> * Фонарик.
> * Запасные батарейки.
> * Отвёртка.
> * Мультиметр.
> * Плоскогубцы.
> * Ключи.
> * Медицинская сумка.
> * Предохранители.
> * Электрические кабели.
> * Карта отеля.
>
> Предметы должны использоваться для исследования.  
> Например, игрок находит неисправный электрический щит.  
> Можно проверить напряжение мультиметром, найти нужный предохранитель и восстановить питание.  
> Это открывает несколько помещений.  
> Но вместе с электричеством запускается старая система вентиляции.  
> И из шахты начинает доноситься человеческий смех.  

**Build spec.** Everything fits in the tool bag, no grid, no weight. Tab shows the open bag beside the map.

| Item | Use | Amount |
|---|---|---|
| Фонарик, запасные батарейки | C6.3 | 1, and up to 4 |
| Отвёртка | Vents, panel covers, two locked cases | From the start |
| Мультиметр | Shows whether a wire is live. Also the truest instrument in the game: on Floor Zero it reads zero while music plays | Thomas gives it (0.5) |
| Плоскогубцы | Cut wire seals, pull nails, turn stuck taps | Workshop, floor 9 |
| Ключи, карта персонала | B3 | On one ring |
| Медицинская сумка | Holds up to 6 dressings and 3 strong painkillers (before 25 Dec 2026: 3 and 1) | Every floor has dressings |
| Предохранители | Panels | 5 in the game, 3 needed |
| Электрические кабели | The old lift, one shortcut on floor 6 | 2 |
| Карта отеля | C1 | From 0.4 |

**The example from the text is the pattern for every repair:** measure, find the part, restore power, rooms open, and *something else* starts as well. Power is never only good news.

| Panel | Gives | And also |
|---|---|---|
| Lower panel, 9 (1.2) | Light on 2, 3, 4 | The televisions switch themselves on |
| Main panel, 9 (3.2) | Lift to 5, 6, 8, cameras, B-12 | The fans start, and somebody laughs in the shaft |
| Pump station, 8 | Water falls by 40 cm, a way to the children's room | Her reflection comes closer in less water |
| Projection room, 6 | Light, a fuse | The film runs (E10.4) |
| Old lift, 11 (6.2) | The way down | The button 0 |

**A running fan** hides the sound of joints in that part of the floor. The player decides whether to switch it off.

---

## C5. Encounters and consequences

> **2. Исследование вместо постоянных погонь**  
> Я предлагаю убрать традиционные обязательные секции, где монстр преследует игрока, а тот должен добежать до определённой точки.  
> Вместо этого делаем три типа взаимодействия с существами.  
> **Наблюдение**  
> Игрок замечает существо, но оно не обязательно атакует. Оно может стоять в конце коридора, передвигаться по потолку или наблюдать через дверной проём.  
> **Контакт**  
> Существо может приблизиться, издать звук, произнести фразу или неожиданно оказаться рядом. Игроку необязательно убегать.  
> **Опасное присутствие**  
> Иногда существо действительно может атаковать. Но такие ситуации редкие и не должны превращать игру в постоянный стелс.  
>
> **3. Что происходит, если монстр тебя обнаруживает?**  
> Здесь я полностью поддерживаю твою идею.  
> Не нужно автоматически отправлять игрока на контрольную точку.  
> Не нужно постоянно заставлять его убегать.  
> Не нужно превращать каждую встречу в испытание на скорость.  
> Я бы использовал систему последствий.  
> Например, Постоялец обнаруживает Даниэля.  
> Вместо обязательной погони возможны разные сценарии:  
>
> * Он медленно спускается с потолка и приближается.
> * Перекрывает выход из помещения.
> * Начинает воспроизводить голос напарника.
> * Несколько секунд стоит перед игроком, а затем исчезает.
> * Оставляет после себя следы.
> * В редких случаях совершает внезапную атаку.
>
> Если атака происходит, игрок может получить ранение, потерять часть ресурсов или оказаться в другой части комплекса.  
> Но смерть не должна быть основным наказанием за исследование.  

From the gameplay list:

> **6. Encounters with creatures**  
> The creatures should create different situations rather than simply chase the player.  
>
> * Hear something moving above the ceiling.
> * See a creature through a window.
> * Find evidence that something entered a room.
> * Hear a familiar voice coming from an empty corridor.
> * Notice something following you through reflections.
> * Encounter a creature blocking a passage.
> * Decide whether to approach, retreat or find another route.
>
> Sometimes the best encounter is one where the creature never attacks.  

### C5.1 Three kinds of encounter: build spec

| Kind | How often | Rules |
|---|---|---|
| **Наблюдение** | Every 6 to 12 minutes from Chapter 2 on | The creature is really there, at 8 m or more, for 1 to 5 s. No sound of its own |
| **Контакт** | 2 or 3 in each ring | Within 4 m, or a voice next to the player. It ends by itself. Standing still is always a safe answer |
| **Опасное присутствие** | **At most 5 in the whole game**, besides 6.7 and the rush at a look (D3.2) | Only under the conditions in C5.3 |

### C5.2 The Guest has found you: what happens

When the Guest is within 6 m and knows about the player, pick one outcome. Never the same twice in a row.

| Outcome (from the text) | Weight | In detail |
|---|---|---|
| Comes down from the ceiling slowly and approaches | 20 | Stops at 1.5 m, head level with the player's. 4 to 10 s. Goes back up |
| Blocks the exit | 15 | Folds itself into the door frame. Leaves after 20 to 40 s, or at once if the player finds another way |
| Starts using a teammate's voice | 25 | One line (D8), then silence |
| Stands before the player, then disappears | 20 | Lamp out for 0.6 s, gone |
| Leaves traces | 15 | Nobody comes. On the way back there are long hand marks on the wall, the bed, the outside of the bag |
| Sudden attack | 5, and only with C5.3 | C5.4 |

### C5.3 When it may attack

All of these: Chapter 3 or later · at least 25 minutes since the last attack · no serious wound · the player heard at least two signs in the last minute · the player did one of three things: ran from it, shone the light at its head for more than 4 s, or came back a third time to a place it had claimed. In E6, E8 and in safe places (C8) it never attacks outside the script.

### C5.4 The attack and what follows

About 2 s: the arms come down, a weight, darkness, breath. Then one consequence from the text:

| Consequence | Chance | In detail |
|---|---|---|
| A wound | 60% | One step worse (C6.1). The player stands where they stood |
| Lost supplies | 25% | One battery or dressing is missing. It lies later somewhere else on this floor (since 25 Dec 2026 not marked on the map: the map marks no things) |
| Another part of the hotel | 15%, always if already seriously wounded | Daniel wakes elsewhere: a made bed in a room on floor 3 or 4, his shoes side by side, the door open. The map shows how to get back |

**There is no death screen and no loading.** If the state is critical and Daniel collapses, he wakes in the hospital on floor 5 with a clean dressing he didn't put on, and one new line stands in the register at the front desk. That can happen as often as it has to, and costs a walk, not progress.

---

## C6. The body

### C6.1 Wounds

> **Система ранений**  
> Я бы добавил три состояния:  

| Состояние | Последствия |
|---|---|
| Лёгкое ранение | Незначительное ухудшение движения |
| Серьёзное ранение | Ограниченная выносливость, заметное дыхание |
| Критическое | Необходимость найти медицинские принадлежности |

> Игрок может восстановиться с помощью найденных аптечек и медицинских предметов.  
> Таким образом, встреча с монстром остаётся опасной, но не превращает игру в бесконечное повторение одного участка.  

> **7. Survival and player condition**  
> Keep survival relatively simple.  
>
> * Health and injuries.
> * Limited medical supplies.
> * Flashlight battery management.
> * Physical exhaustion after dangerous encounters.
> * Temporary movement limitations after injuries.
>
> I wouldn’t add hunger, thirst or complicated crafting. They would distract from the horror.  

| State | Build spec |
|---|---|
| **Лёгкое ранение**, yellow | Since 25 Dec 2026 (the owner's wish) every part of the body has a state of its own: white, yellow, red, and broken, red with black stripes. **Legs:** he walks at 88 / 74 / 55%, runs shorter, limps. **Arms:** reaching and working take 1.4 / 1.9 / 2.6 times as long. Yellow heals by itself after 10 minutes, one part after the other |
| **Серьёзное ранение**, red | **Head:** the picture swims, doubles and leans, in three strengths. **Body:** the next blow costs one state more in 35 / 70 / 100% of cases. With red arms or a red body no furniture is pushed. Audible breathing (creatures hear it at 3 m) |
| **Критическое**, broken | The same, at its worst, and a heartbeat. After 6 minutes with a broken part, a blow on it, or a second broken part, Daniel collapses (C5.4). Where a blow lands is chance |

Supplies: 26 dressings on all floors and 3 painkillers. A dressing heals **one part by one state**, and he chooses which, on a drawing in the bag (the owner's wish, 25 Dec 2026). A painkiller makes every wound hamper him one state less for 4 minutes. A place to sit is enough, 5 s.

### C6.2 Strength

Running lasts 7 s and comes back in 10. After a contact Daniel is tired for a minute: shorter runs, louder breath. Two small drawings without words stand top left (the owner's wish, 24 Dec 2026): how loud he is, and his body, white, with a hurt part in yellow, red, or red with black stripes. The noise bars turn red near the maximum (25 Dec 2026). Every attack marks a part: claws tear over the picture, the figure grows for 4 s, the part burns red (25 Dec 2026).

### C6.3 Flashlight

| Mode | Beam | Battery | Note |
|---|---|---|---|
| Ближний | 60°, 8 m | 12 minutes | For rooms and the map |
| Дальний | 22°, 18 m | 5 minutes | For high ceilings. The Guest notices it |
| Приглушённый | 45°, 3 m | 30 minutes | Hand over the glass |

Empty never means black: a faint glow stays for 1.5 m. Changing a battery takes 2.5 s and clicks.

---

## C7. Noise, hiding, the original mechanics table

> **9. Игровые механики**  
> Чтобы это был полноценный survival horror, а не интерактивный фильм:  

| Механика | Реализация |
|---|---|
| Фонарь | Ограниченный заряд, разные режимы освещения |
| Прятки | Шкафы, кровати, технические ниши |
| Шум | Существа реагируют на звук |
| Преследование | Разные способы охоты |
| Баррикады | Можно временно блокировать проходы |
| Исследование | Ключи, инструменты, секретные помещения |
| Стелс | Можно отвлекать существ предметами |
| Выносливость | Бег ограничен физическим состоянием |
| Раны | Повреждения влияют на движение |
| Звуковая система | Пространственный звук и ложные источники |

> Важный принцип: оружия практически нет.  
> Даниэль не солдат.  
> Он не может победить этих существ в прямом бою.  
> Его инструменты — фонарь, отвлекающие предметы, ключи, электрика и собственная способность быстро принимать решения.  

**What holds now.** Flashlight, noise, exploration, distraction, strength, wounds and sound hold as above. **Chases, hiding and barricades are optional**: they exist, they help, and no part of the game asks for them.

| | Build spec |
|---|---|
| **Noise** | Radius in metres: crouching 1.5, walking on carpet 3, on tile 5, running 9 to 14, door 8 (slowly 2), drawers and boxes 6.5, wardrobes and lockers 8, machines 10, switches 4, taking a thing 3.5, sitting down or standing up 4, battery change 5, dropped object 12, pushing furniture 10, wading 8. Several at once add up. A closed door halves it, a wall leaves a third. The Listener lives by noise. **So does the Guest since 25 Dec 2026** (the owner's wish; `heed` in `creatures/mind.js`): quiet slows its clocks, noise speeds them up to 4 times and draws it near; over him while he keeps quiet for 9 to 16 s, it gives up and stays far away for minutes (`creatures/leaving.js`); after 5 s of real din it comes over the ceiling, stops above him and listens (`creatures/heard.js`). Stand still, and it goes on. Move, and it attacks |
| **Hiding** | Wardrobes, under beds, technical niches. Two or three per floor. A creature nearby loses interest after 15 to 30 s. Used often, the place has traces next time |
| **Barricades** | A chair under a handle, a wardrobe pushed across a door. It holds for a while. The Guest comes over the top anyway |
| **Distraction** | A thrown object, a ringing phone, a radio. Good against the Listener. The Guest looks at the player instead of the noise |

---

## C8. Safe places that stop being safe

> **8. Что я бы ещё добавил: безопасные места, которые перестают быть безопасными**  
> Это одна из моих любимых идей для проекта.  
> В отеле есть несколько мест, которые игрок постепенно начинает считать безопасными.  
> Например, ресепшен.  
> Там горит свет, работает старый компьютер, стоит кресло.  
> Игрок может вернуться туда, проверить карту, изучить найденные документы.  
> Но однажды, после очередного посещения, он замечает, что на стойке регистрации стоит дополнительный ключ.  
> На нём написано:  
> 713 — OCCUPIED.  
> Игрок его не приносил.  
> На следующий раз кресло будет немного сдвинуто.  
> Потом компьютер окажется включён.  
> На экране будет открыта схема отеля.  
> И на ней появится новое обозначение:  
> RECEPTION — OCCUPIED.  
> Это не должно превращаться в регулярную атаку на безопасную зону.  
> Достаточно нескольких таких событий за всю игру, чтобы игрок перестал чувствовать себя полностью защищённым.  

**Build spec.** Three such places: the **reading corner on floor 1**, the **staff rest room on floor 9**, the **doctor's office on floor 5**. In each: warm light, a seat, a table for documents, silence. Sitting down saves the game.

| ID | Place | When | Change |
|---|---|---|---|
| SAFE-1 | Reception | First visit after 4.5 | The extra key: `713 — OCCUPIED`. **It also turns the switch for floor 7** (B3) |
| SAFE-2 | Reception | Next visit | The armchair has moved a little |
| SAFE-3 | Reception | After that | The computer is on, the hotel plan on its screen, and `RECEPTION — OCCUPIED` |
| SAFE-4 | Rest room, 9 | Chapter 5 | Two cups. Both hot |
| SAFE-5 | Doctor's office | Any time after a collapse | His own card, filled in, dated 1994 |

Nothing ever attacks here. No more than these five.

---

## C9. Events and small changes

> **8. Unscripted events and environmental surprises**  
> This is particularly important for replayability.  
> Examples:  
>
> * An elevator opens on a floor that shouldn’t exist.
> * A telephone rings in a room without electricity.
> * A previously locked room is suddenly open.
> * A television displays a live image of another room.
> * A door slowly closes behind the player.
> * Footsteps follow the player, but stop when he stops.
> * A room appears slightly different when revisited.
> * An NPC appears somewhere unexpected.

> **ФИНАЛЬНЫЕ ЗВУКОВЫЕ СОБЫТИЯ**  
> Эти события могут происходить без диалогов.  
>
> 1. Три удара по стене в пустом номере.
> 2. Медленные шаги на потолке.
> 3. Тихое дыхание в вентиляции.
> 4. Звук открывающейся двери за спиной.
> 5. Звонок телефона в комнате, где нет телефона.
> 6. Голос регистратора из выключенного динамика.
> 7. Детское напевание в пустом бассейне.
> 8. Тихий смех в техническом коридоре.
> 9. Щелчки суставов в момент, когда игрок смотрит на карту.
> 10. Голос самого Даниэля из комнаты, в которой он ещё не был.

**Noises nobody makes** (the owner's wish, 25 Dec 2026): some 37 kinds, every 3 to 15 s (three times as often, his later wish the same day), in `creatures/noises.js`, beside this list and not bound to its 90 s. **Build spec.** One list, one manager (the director, F7.3). Every event needs a condition the player creates or a place they visit. A timer may delay it, never cause it. Seeded, so two playthroughs differ. At least 90 s between any two, none during dialogue, none within 60 s of an encounter.

| ID | Condition | Event |
|---|---|---|
| EV-1 | Third ride in the service lift, or any ride after midnight | The doors open on a floor that isn't on the panel. Wallpaper, a lamp, a tray by a door. They close after 8 s |
| EV-2 | Entering a room with no power | The phone rings. It has no cable |
| EV-3 | A room that was locked twice | Now it stands ajar, the light on |
| EV-4 | A television left on | It shows the room the player was in last, live, empty |
| EV-5 | Standing with the back to an open door for 20 s | It closes slowly |
| EV-6 | Walking a corridor of 15 m without turning | Steps behind. They stop one step after his |
| EV-7 | Returning to a searched room | Its second state (C3.2) |
| EV-8 | Reception after 4.1, before E6 | Thomas's coat hangs in the cloakroom. It is dry |
| EV-9 | Opening the map in a quiet corridor | Clicks of joints, slow, above. They stop when it closes |
| EV-10 | Passing a room not yet visited, from Chapter 3 | Daniel's own voice inside, talking quietly, as if on the radio |
| EV-11 | Empty pool hall seen from the balcony | A child hums |
| EV-12 | A speaker with its cable cut | The Registrar: one polite sentence from D8 or 0.3 |
| EV-13 | An empty room, sitting on the bed | Three knocks on the wall |
| EV-14 | Staying in one room for more than 40 s | The example from D3 (state 3): his own voice outside, then the handle. He has to have said the line himself before: use it in 0.4, when he closes the folder |
| EV-15 | Lift doors, once, on floor 1 | The Duty's lift, D6 |

**Loud scares:** the scream in room 412, the blink in 713, the light going out in 6.7, the first attack, and since 24 Dec 2026 (the owner: "make all of the scares much more scary") the frights in `creatures/frights.js` and `creatures/dread.js` (two feet under the door, a shadow without a body, a hand from under the bed, the power failing). Since 25 Dec 2026 also `sight`: while he walks the lamps fail, for half a second they are on and it hangs from the ceiling before him, dark, and it is gone.

---

## C10. Dialogue, silence and companions

### C10.1 The owner's rules

> **ЧАСТЬ I. ПРОЛОГ И РЕГИСТРАЦИЯ**  
>
> 0. Общие правила постановки
>
> **Система диалогов**  
> В игре используются четыре типа разговоров:  
>
> 1. Сюжетные диалоги. Обязательные сцены, раскрывающие историю и отношения персонажей.
> 2. Контекстные диалоги. Запускаются, когда игрок подходит к определённому объекту, обнаруживает документ или попадает в необычное место.
> 3. Случайные разговоры. Необязательные реплики команды во время исследования.
> 4. Имитации. Реплики существ, которые могут воспроизводиться из вентиляции, за дверями, по рации и из других источников.
>
> **Правило поведения персонажей**  
> Персонажи не должны постоянно комментировать каждое действие игрока.  
> Если Даниэль долго исследует комнату, Сара может молчать. Если игрок несколько раз возвращается в одно помещение, разговоры не должны проигрываться заново полностью.  
> Важные реплики произносятся только один раз, если специально не предусмотрен другой вариант.  

> Да. Я предлагаю оформить это как полный сценарий HOTEL BELLMONT: не просто набор случайных фраз, а все диалоги в хронологическом порядке — от прибытия команды до финала.  
> Включу:  
>
> * реплики всех персонажей и существ;
> * разговоры команды во время исследования;
> * переговоры по рации;
> * фразы, которые произносят монстры, включая имитацию голосов;
> * записки, письма, журналы, объявления и сообщения на экранах;
> * звуковые реплики и события, где персонаж не говорит, но его поведение важно для сцены.
>
> Чтобы история не превратилась в бесконечный поток объяснений, часть информации будет раскрываться через обрывки разговоров, документы и странные повторения фраз.  
> Ниже — первая цельная версия сценария с установленным составом команды. Имена второстепенных персонажей можно будет изменить.  

### C10.2 Build spec

- **Data.** (In E11 the speaker stands in the heading, not before the line. In D8 the lines are bullets.) Every spoken line is one entry in `src/data/lines.json`: scene, order, speaker, text, condition, type (one of the four above), source (person, radio, vent, door, phone, television, speaker), once or repeat. Generate it from part E with a script, because the format there is regular: `> **Имя:** — текст`. Check the result against this file automatically.
- **Order of importance:** story, then context, then random, then imitation. A lower one waits or is dropped, never cut off mid-word.
- **After a line of any kind, 6 s of silence** at least, unless the script goes on.
- **A repeated visit** plays only what the script marks for it. Otherwise nothing.
- **If the player walks away** from a talk, the other person stops, and goes on when they come back, once.
- Pauses in the script («Пауза», «Пауза 3 секунды») are real: 2 s when no number is given.

### C10.3 Sara walking with Daniel

- She keeps 1.5 to 3 m behind or beside him, stops when he stops, never blocks a door, never enters a room before him.
- She looks at what the player looks at for more than 2 s, and sometimes at the ceiling.
- She has something to do in every room: reads, checks a tap, writes in her notebook.
- She can't be lost: if the way is blocked she waits by the last door and says one line from E11.
- She is silent most of the time. That is a rule in the text.

---

## C11. Saving and settings

- **Saves by itself** at the start and end of every scene, on finding a needed item, after an encounter, and when the player sits down in a safe place. Three slots to choose from besides.
- Saved: position, rooms (seen, searched, second state), both map records, marks, notes, items, wounds, lines already spoken, events used, seed.
- Loading is only for returning to the game. No event ever sends the player back to a save.
- **Settings:** volume (voices, effects), subtitles, brightness with a test picture, picture lines (F1), «Телевизор», «Меньше вспышек», mouse speed, keys, fullscreen.
- **Keys:** mouse, WASD, Shift run, C crouch, E use, F light, wheel for its mode, R battery, Q throw, Tab or M map and bag, Esc pause.

---

# PART D. THE CREATURES

## D1. The Guest («Постоялец»): body

> **2. Монстр — «ПОСТОЯЛЕЦ»**  
> Вот здесь начинается настоящий хоррор.  
> Это существо не похоже на человека, но при первом взгляде мозг именно так его воспринимает.  
> Его называют Постояльцем.  
> Никто не знает, откуда оно появилось.  
> **Внешность**  
>
> * Рост в вертикальном положении около 2,7 метра.
> * Чрезвычайно длинные конечности.
> * Тонкое, почти истощённое тело.
> * Кожа бледная, с сероватыми участками.
> * На голове нет привычных человеческих черт лица.
> * Вместо глаз — две глубокие вертикальные впадины.
> * Рот расположен слишком низко, почти у основания шеи.
> * Пальцы заканчиваются длинными костяными отростками.
>
> Но самое отвратительное — его позвоночник.  
> Он состоит из множества подвижных сегментов.  
> Благодаря этому существо может складываться практически под любым углом.  
> Оно может:  
>
> * Прижиматься всем телом к потолку.
> * Протискиваться в вентиляционные шахты.
> * Обвивать себя вокруг труб.
> * Стоять на четырёх конечностях, при этом его голова находится ниже туловища.
> * Передвигаться по стенам без заметных усилий.
>
> **Самое страшное**  
> Постоялец не ходит, как обычное существо.  
> Он цепляется за поверхность отдельными конечностями.  
> И передвигается абсолютно бесшумно.  
> Пока не решит издать звук.  
> Тогда слышно характерное:  
> КЛАК… КЛАК… КЛАК…  
> Это звук его суставов.  
> Иногда он появляется совсем рядом.  
> Ты поворачиваешься.  
> Ничего.  
> Смотришь на пол.  
> Проверяешь коридор.  
> И только когда поднимаешь голову, видишь, что он уже находится над тобой.  
> Примерно в метре.  
> Неподвижно.  
> Сложив конечности вокруг трубы.  
> И смотрит вниз.  

> **3. Правило монстра**  
> У Постояльца есть очень конкретная особенность.  
> Он не охотится на людей обычным способом.  
> Он имитирует поведение окружающего мира, чтобы человек сам приблизился к нему.  
> Он изучает звуки.  
> Голоса.  
> Привычки.  
> Поведение.  
> И постепенно начинает воспроизводить их.  
> В начале игры игрок слышит обычные звуки отеля.  
> Работающий лифт.  
> Шаги сотрудников.  
> Разговоры.  
> Открывающиеся двери.  

The room 206 scene that follows this passage in the text is E10.1.

| Item | Model spec `[ADDED]` |
|---|---|
| Height | 2.7 m upright. Folded flat against a ceiling only 35 to 40 cm deep |
| Proportions | Torso 0.9 m, neck 0.35 m, arms about 1.6 m, legs about 1.5 m. Shoulders narrower than a person's |
| Triangles | 7,000 to 8,000. PS2 hero models ran about 3,000 to 6,000, and the spine deserves the extra |
| Textures | One 512×512 skin, one 256×256 for head and hands, 256 colours each. Grey patches, thin skin over bone, damp sheen |
| Head | Smooth, no face. Two deep vertical hollows, modelled as real cavities so the flashlight throws shadow into them. No glow, ever |
| Mouth | Low, almost at the base of the neck. When it opens, the throat opens with it |
| Hands and feet | Four long fingers ending in bone spurs of 6 to 9 cm. The feet grip like hands |
| Spine | 14 visible vertebrae, each a ridge the light can catch |
| Skeleton | About 75 bones: 14 spine, 4 neck and head, 1 jaw, 4 limbs of 5 bones, 2 for each finger, the rest for breath and skin slide |

**Test:** at 12 m in half light, a new player should think "someone is standing there" and only then notice what is wrong.

---

## D2. The Guest: movement and sound `[ADDED]`

It holds on with separate limbs, so don't use a looping walk animation. Solve it live:

1. **Path.** The AI gives a smooth path along ceilings, walls, vents and, rarely, the floor (D3.3). Each point has a position and a surface normal.
2. **Spine.** The 14 segments follow the path like a train on rails, each offset by its own thickness. Up to 35° of bend per joint, 15° of twist. That gives folding at almost any angle with no special cases.
3. **Grips.** Each hand and foot has a home point beside the body. When its grip is more than 0.9 m from home (0.6 m in tight places), cast rays for a new hold, preferring pipes, beams, lamp frames and door frames.
4. **Steps.** One limb at a time while watching, two on opposite sides when fast. A limb leaves in 0.10 to 0.14 s, overshoots by a few centimetres and settles. The body moves only while two limbs hold.
5. **Limbs.** A small FABRIK or CCD solver plus a pole direction. Elbows and knees may bend either way. About 150 lines, no library.
6. **It doesn't turn round.** The tail end becomes the front: hips lead, the head slides back through between the arms.
7. **Head.** Separate from all this. It stays level and fixed on what it listens to.

**Poses to blend into** (made in Blender): flat on the ceiling · wrapped round a pipe, looking down · folded in a vent with only the head out · folded into a door frame (C5.2) · standing in a corridor, head slowly rising and tilting (1.7, 2.4, 7.3) · raising one arm (2.4) · on four limbs with the head at 90° (E-UP) · unfolding from a sitting human (E10.2) · lowering the arms to grab · mouth opening · leaving through a gap 25 cm high.

**Details that sell it:** plaster dust falls where a spur bites. Ceiling tiles give 1 to 2 cm. Lamps it touches swing. When it stops, everything stops at once.

**Two traps.** Three.js culls skinned meshes by their rest pose, so a stretched pose can vanish at the screen edge: set `frustumCulled = false`. And clamp the grip search to the current room, or a hand will reach through a wall.

**Sounds**

- **Silent by default.** No footsteps, no scraping, unless the script says so.
- **КЛАК** is a joint. Fire it from the joint that bends. Never a loop. Six to eight dry recordings (knuckles, celery, snapped bamboo, a wooden ratchet), pitched down a little.
- **Breath:** 6 or 7 per minute through the wide throat, heard only within 4 m.
- **Voice:** stolen voices only. **Its own voice is heard once**, in 7.1a.

---

## D3. The Guest: behaviour

### D3.1 The owner's five states

> **4. Его поведение — почему от него действительно страшно**  
> Я бы не делал монстра постоянно преследующим игрока.  
> Это быстро перестаёт пугать.  
> Постоялец должен иметь несколько состояний поведения.  
> **Состояние 1. Присутствие**  
> Существа нет в поле зрения.  
> Но оно находится в той же части здания.  
> Игрок может заметить:  
>
> * Необычный звук над потолком.
> * Следы на пыльной поверхности.
> * Слегка прогнувшуюся потолочную плиту.
> * Движение тени в верхней части стены.
> * Чужое дыхание в вентиляции.
>
> Никакой музыки.  
> Только окружение.  
> **Состояние 2. Наблюдение**  
> Существо находится неподалёку.  
> Оно изучает игрока.  
> Иногда можно увидеть его конечность, медленно исчезающую за углом потолка.  
> Иногда — голову, выглядывающую из вентиляции.  
> Но оно не нападает.  
> Оно ждёт.  
> **Состояние 3. Имитация**  
> Существо начинает воспроизводить голоса.  
> Причём не только голоса погибших.  
> Оно может имитировать самого игрока.  
> Например, Даниэль находится в комнате.  
> Из коридора слышится его собственный голос:  
> «Так, всё, я выхожу».  
> Через секунду из-за двери раздаётся звук открывающейся ручки.  
> Но игрок не трогал дверь.  
> **Состояние 4. Охота**  
> Теперь существо перестаёт скрываться.  
> Оно быстро перемещается по потолку.  
> Его движения резкие, но не хаотичные.  
> Оно способно менять направление практически мгновенно.  
> Игрок должен бежать, искать укрытие, закрывать двери и использовать окружающую среду.  
> Но есть одна проблема.  
> Обычные двери его не останавливают.  
> Оно может пролезть через щель между дверью и потолком.  

**What the updated concept changes:** states 1, 2 and 3 are nearly the whole game now. State 4 exists only as "Опасное присутствие" (C5) and in scene 6.7. State 5 is short. It never patrols or searches the hotel for the player.

### D3.2 Build spec

One agent with one real position in the building at all times. **Never fake it:** if the player hears it above the corridor, it is above the corridor.

| State | Enters when | Does | The player notices | Leaves when |
|---|---|---|---|---|
| **0 Away** | After a contact, or by story | Stays two or more rooms off | Nothing. The quiet is real | 3 to 8 minutes |
| **1 Присутствие** | It is on this floor, out of sight | Moves above and around, avoids light | One sign every 40 to 120 s from the text's list | Interest rises or falls |
| **2 Наблюдение** | Line of sight within 14 m from a dark or high place | Holds still, watches, withdraws slowly if looked at | A limb sliding away, a head in a vent | The player leaves or comes closer |
| **3 Имитация** | The player is alone, and it has heard something worth using | One voice or sound from the wrong place (D3.4) | A familiar voice, a door | Used once |
| **C Контакт** | C5.1 | One outcome from C5.2 | – | 10 to 40 s |
| **4 Опасность** | **C5.3 only** | Fast over the ceiling, changes direction at once | КЛАК quickening, lamps swinging | At most 20 s, or C5.4 |
| **5 Поиск** | After a danger ended without contact | Goes once to the last place it heard the player | Slow joints overhead | 15 s |

**Speeds:** watching 0.3 to 0.8 m/s, following 1.6, danger 7.5 (before 25 Dec 2026: 4.2). The player walks 1.9 and runs 4.2.

**Being looked at** (the owner's wish, 25 Dec 2026). Looked at, or towards, for about half a second while it hangs in the open, it screams and comes at 19 m/s (`creatures/rush.js`): one consequence of C5.4. About four times in ten it is only gone (`creatures/dread.js`), and may be behind him, above him or two metres before him the next moment. A shut door, a safe place, hiding, or eyes off it at once and standing still save him. Then 65 s of peace. Before: it froze and withdrew.

**It learns:** it stops calling a player who never answers and uses doors instead. It waits outside the light of one who keeps the lamp on. After 713 it turns handles instead of going over the top.

### D3.3 Where it can go

- A surface graph built from the same room data as the level: a node every metre on ceilings and high on walls, along pipes and in vents, every 1.5 m on floors.
- Costs: ceiling 1, pipe 0.8, vent 0.8, wall 1.3, floor 3.
- Special links: vent grille (0.8 s, rattles), gap over a door (1.6 s fast, 4 s quiet), wall to ceiling corner (free).
- A* over a few hundred nodes per floor is cheap. Travel through vents takes real time.
- It never appears inside the view, and never within 12 m unless it really travelled there.

The ready library recast-navigation assumes one "up" and walkable floors, so it doesn't fit ceilings.

### D3.4 Mimicry and the speech budget

The owner wants it to speak less, and there are 45 free lines in D8. So the lines exist, and the budget keeps them rare.

- **One free line per 8 minutes at most**, and never two from the same list in a row. Lines inside scenes don't count.
- **Each of the unusual phrases** («Мне нравится этот голос», «Можно я возьму его?» and so on) is heard **once per playthrough**, at most three of them in one playthrough, and none before Chapter 3. Each belongs to a quiet moment: the player has just read something or is standing still.
- **Which voice:** Elliot's only after 1.6, Sara's when the real Sara is somewhere else, Daniel's from 2.2, an unknown person's on floors 2 to 6.
- **It uses the voice in the wrong place.** «Тут безопасно» from inside a locked cupboard is worth more than ten calls for help.
- **It can be told apart by a careful player.** Every imitation has exactly one flaw: the same recording heard before, a source at ceiling height, the echo of another room, or a name nobody used there. Never two, never none.
- **About one voice in four is harmless.** Otherwise players learn to ignore them all.
- **Subtitles name the person it imitates.** They don't help the player cheat. Only where the script writes "Настоящая Сара" does the player learn the difference by hearing both.

### D3.5 Fairness

Log every contact and every danger with its reasons.

1. In the minute before, the player could perceive at least two signs, one of them audible.
2. Before a danger, three КЛАК sounds and 2.5 s.
3. There is a way out: a door, a corner, or simply standing still.
4. Never while reading, in the map, in the first 20 s of a scene, during a line, or while carrying out a repair.
5. Unpredictable means *which*, *where* and *when* inside these limits, chosen by the seed. It never means breaking them.

### D3.6 How it changes through the story

| Part | Presence | Voices | Body |
|---|---|---|---|
| Prologue, Chapter 1 | Barely | Elliot (1.6), Sara (1.7) | One or two glimpses |
| Chapter 2 | On floors 2 to 4 | Daniel, Sara | Watches openly at the end of corridors |
| Chapter 3 | Close, in the vents | A laugh, Elliot | First possible danger |
| Chapter 4 | Not in the pool: that floor belongs to the Mother | Elliot on the radio | – |
| Floor 7 | In the room | Sara | Shown in full for 0.2 s |
| Chapter 5 | Behind the player | Thomas | Hangs above him |
| Chapter 6 | Beside him, as Sara | Sara | The chase, 6.7 |

---

## D4. The ceiling

### D4.1 The owner's text

> **5. Самая страшная механика — потолок**  
> В обычных играх игрок постоянно смотрит вперёд.  
> Здесь это ошибка.  
> Постоялец преимущественно передвигается по верхним поверхностям.  
> Поэтому игрок должен постоянно контролировать:  
>
> * Потолок.
> * Верхние углы комнат.
> * Вентиляционные отверстия.
> * Пространство над дверями.
> * Тёмные участки между трубами.
>
> Но нельзя превратить это в простое правило «всегда смотри наверх».  
> Потому что тогда игрок привыкнет.  
> Поэтому игра иногда создаёт ложные признаки присутствия.  

### D4.2 Looking up has a price `[ADDED]`

- Vertical field of view is 62° (about 94° across at 16:9). Looking straight ahead, a 2.5 m ceiling is visible only from about 1.4 m in front, a 4.2 m lobby ceiling from about 4 m, the pool's 5.5 m from more than 6 m. Straight above is blind, and the Guest prefers that cone.
- Looking up more than 35° slows walking to 60%.
- The Duty and the Listener live below eye level. The player has to choose where to look.
- **Tells:** a sagging tile, a corner that is too deep, a grille open that was shut, the dust on top of a door wiped clean, one pipe too many. Since 25 Dec 2026 (the owner: there was nothing to see) wherever it goes above a room he can see, the tiles and grilles bend down under its hands one after another, up to 20 cm, dust falls, lamps swing (`creatures/above.js`).
- **False signs** are real small events (loose insulation, a dripping pipe, a moth in a lamp). About two for each true one. Afterwards the player can always see what it was.

### D4.3 Making "above" clear

Browser 3D sound is weak at height, so stack three cues: the sound is muffled as if through a tile and almost without echo, something falls or moves (dust, a lamp), and it gets a little clearer when the player looks up at it. Teach it once with a harmless rat in 1.2.

### D4.4 Set piece E-UP

> Например, игрок замечает движение наверху.  
> Поднимает голову.  
> Это всего лишь оторвавшийся кусок изоляции.  
> Он продолжает идти.  
> Через несколько секунд из-за спины раздаётся звук.  
> КЛАК.  
> Затем ещё один.  
> И ещё.  
> Игрок медленно поворачивается.  
> Постоялец стоит в коридоре на полу.  
> Он никогда раньше не стоял так.  
> Его конечности касаются земли.  
> Туловище почти вертикально.  
> Голова наклонена на 90 градусов.  
> Он медленно открывает рот.  
> И произносит голосом Даниэля:  
> «Почему ты перестал смотреть наверх?»  

**Build spec.** The player keeps control. Once per playthrough, Chapter 2 or 3.

- **Armed** when the player looked up at least 12% of the time for 5 minutes and then under 3% for 60 s, in a straight stretch of 12 m or more. Not fired by the end of Chapter 3: drop it.
- Movement above, insulation hangs swinging. 4 to 7 s of normal walking. КЛАК, 1.1 s, КЛАК, 0.8 s, КЛАК, from behind on floor level.
- It stands 6 m away. After 1 s of being looked at, the mouth opens and the line plays in Daniel's voice.
- Every lamp in the corridor dies for 0.8 s. When they return it is gone, and one ceiling tile is open. Nothing else for 5 minutes. It costs nothing but nerves.

### D4.5 Set piece E-CRAWL

> И ещё одна вещь: я бы сделал так, чтобы иногда игрок слышал звук открывающейся двери за собой, оборачивался и видел совершенно пустой коридор. А затем, когда он продолжал идти, камера на долю секунды показывала бы потолок позади него — где Постоялец уже медленно ползёт следом.  
> Не скример. Не кат-сцена.  
> Просто игрок сам понимает, что всё это время шёл прямо под ним.  

**Build spec.** Up to three times per playthrough, from Chapter 2 on.

1. The Guest is really there, on the ceiling 5 to 9 m behind.
2. A real door opens behind the player. If they turn: an empty corridor, the door ajar, the Guest flat behind a beam.
3. When they have walked on for 4 to 8 s, the view flips for **0.13 s** to what Daniel would see if he looked back and up. It is crawling there. Walking never stops, no sound marks it.
4. Nothing follows. If the player turns now and looks up, it is really there and withdraws.

Off when «Меньше вспышек» is on: use a shadow passing over the floor ahead instead.

---

## D5. The other creatures: rules, and Слушатель

> **6. Другие существа**  
> Одного монстра недостаточно для полноценной игры.  
> Но я бы не стал добавлять десятки случайных противников.  
> Каждое существо должно создавать свой тип страха.  

| Creature | The one rule | Where |
|---|---|---|
| The Guest | Know where it is, and don't look at it (the owner's wish, 25 Dec 2026) | Everywhere but the pool |
| The Listener | Be quiet | B-12 (3.3), then dark technical rooms and floor 5 |
| The Duty | Don't look away | 5.4, before that at a distance on floors 1, 6 and in a lift |
| The Mother | Trust the water, not your eyes | Floor 8 only |

Never two in one place, except that the Guest may be somewhere above. **The Maid** (Горничная, the owner's wish, 25 Dec 2026, `creatures/maid.js`): weeps with her face to a wall on floors 2 to 5, 7 and 10. Don't shine on her, don't run, don't come close: she runs on hands and feet, belly up. She also stands in wardrobes.

### Слушатель (the Listener)

> **I. Слушатель**  
> Небольшое существо, которое практически никогда не двигается.  
> У него нет глаз.  
> Вместо них — гладкая кожа.  
> Но уши огромные и непропорциональные.  
> Оно располагается в тёмных комнатах и прислушивается.  
> Оно реагирует на звуки игрока.  
>
> * Быструю ходьбу.
> * Бег.
> * Падение предметов.
> * Открытие дверей.
> * Перезарядку фонаря.
>
> Если игрок шумит, Слушатель начинает приближаться.  
> Причём он не атакует сразу.  
> Он садится неподалёку и издаёт звук, похожий на человеческое дыхание.  
> Если игрок отвечает звуком или подходит слишком близко, он бросается на него.  

**Build spec** `[ADDED]`. 70 cm tall when crouched, thin, pale brown, 2,500 triangles. Ears as long as its forearm, turning separately. They point at every sound a moment before it reacts.

| State | Behaviour |
|---|---|
| Listening | Motionless in a corner. Only the ears move |
| Roused | Crawls towards the sound at 1.25 m/s and stops about 2 m away |
| Sitting | Sits down and breathes like a person, 6 to 14 s, in the rhythm of Daniel's own breath (3.3: «Оно повторяет меня») |
| Speaking | One line from D8 at most |
| Lunge | A loud noise while it sits, or coming within 1.4 m: it leaps past or over the player, **light wound**, and is gone into the dark |

A thrown object sends it away. In 3.3 the first lunge only knocks the player down. "Летучая мышь" (Elliot, E11) is a fair description from far off, so its silhouette may suggest one.

---

## D6. Дежурный (the Duty)

> **II. Дежурный**  
> Внешне напоминает обычного сотрудника отеля.  
> Носит старую униформу.  
> Стоит в коридорах.  
> Иногда держит поднос.  
> Он никогда не приближается к игроку, пока тот смотрит на него.  
> Но стоит отвернуться, как он оказывается ближе.  
> Его особенность — он способен появляться в совершенно обычных местах.  

> Игрок может выйти из лифта.  
> На стойке регистрации стоит Дежурный.  
> Игрок смотрит на него.  
> Он улыбается.  
> Двери лифта закрываются.  
> Через несколько секунд они открываются.  
> Дежурный уже стоит внутри.  

This lift scene is event EV-15 (C9): once, on floor 1, any ride after Chapter 2. When the doors open and he is inside, he says one line from D8 and the lights flicker. He isn't there any more.

**Build spec** `[ADDED]`. 1.85 m, burgundy uniform with brass buttons, white gloves, neat grey hair, 4,000 triangles. The face is correct in every detail and doesn't move when he smiles. Only the mouth does.

- **Watched** (in view, clear line, enough light): he stands still and smiles. Found close behind, he comes with a blow (the owner's wish, 25 Dec 2026).
- **Not watched:** he gains 2.4 m per second, only over free floor, always ending in a natural pose for an employee. Nobody ever sees him move. Darkness counts as looking away.
- **Within 0.8 m, unseen for 1.1 s:** he says one line close to the ear and is gone. The Guest is on this floor within a minute. Who keeps staring at him from there gets a scratch (25 Dec 2026).
- **Getting rid of him:** through a door and shut it, or walk backwards keeping him in view.
- He looks at the ceiling whenever the Guest is above. It is the most honest warning in the game. Never explain it.

**Is he the Registrar?** `[ADDED]` No: the Registrar belongs to the desk, the Duty to the corridors. Same uniform, same manners, different faces.

---

## D7. Мать (the Mother)

> **III. Мать**  
> Самое опасное существо комплекса.  
> Она появляется только в затопленных помещениях.  
> Очень высокая.  
> Длинные мокрые волосы.  
> Невозможно рассмотреть её лицо.  
> Она никогда не бежит.  
> Не кричит.  
> Не преследует открыто.  
> Вместо этого она начинает тихо напевать детскую мелодию.  
> Если игрок слышит её голос, значит, она уже находится в том же помещении.  
> И есть ещё одно правило.  
> Если игрок видит её отражение в воде, нельзя смотреть на неё напрямую.  
> Потому что отражение всегда показывает её настоящее положение.  
> А оно может быть совсем не там, где стоит её отражение.  

**The rule, in the owner's own words** (first full script, placed in 4.5): the reflection does not show the same thing that stands in front of you.

**Build spec** `[ADDED]`. 2.4 m, long wet hair to the waist, a colourless bathing gown, 4,500 triangles. Hair in 10 to 12 swinging strips.

| | The true one | The figure |
|---|---|---|
| Seen | Only in the water's reflection | Only by looking directly |
| Position | Where she really is | 5 to 12 m away from that, usually where the player wants to go |
| Danger | Her touch | None |

- **Reading her:** the reflection shows her beside a pillar, but beside that pillar there is nobody. That empty place is where she is.
- **Looking at the figure** for more than 0.8 s stops the singing, and the true one comes nearer at 1.9 m/s. Look down and stand still for 3 s and she stops too.
- She drifts 0.4 m/s and turns towards ripples. Wading fast makes ripples.
- **The singing** comes from the true position. No singing, no Mother.
- **Her touch:** hands from below, the view goes under, silence. Daniel wakes in the changing room, soaked, with a **serious wound**. The map shows a new wet mark. No death, no loading.
- **Answering her** (4.3, 4.5) is always safe. The scenes are talks, not attacks.
- **Technique:** the reflection is a second render from below the surface. The true Mother is on a layer only that camera sees, the figure on one only the main camera sees.

**Her tune** `[ADDED]`: slow, 60 beats per minute: A3 C4 E4 D4 · C4 B3 A3 – · A3 C4 E4 F4 · E4 – – – · D4 F4 E4 C4 · D4 C4 B3 G3 · A3 C4 B3 G♯3 · A3 – – –. The words «Спи, малыш… спи…» (E5) fall on the last two bars. Until 4.4 she leaves out the last note every time.

**She is alone.** The tape in 4.4a says there never was a child, the tape in 4.4 has one speaking. Both stay. Don't solve it.

---

## D8. Creature lines for free use

> **ДОПОЛНИТЕЛЬНЫЕ РЕПЛИКИ СУЩЕСТВ**  
> Эти фразы не привязаны к конкретной сцене. Они могут случайно воспроизводиться во время исследования.  

> **Постоялец**  
> Имитация человеческих голосов:  
>
> * «Ты меня слышишь?»
> * «Помоги мне».
> * «Я здесь».
> * «Не оставляй меня».
> * «Даниэль, подожди».
> * «Я нашёл выход».
> * «Открой дверь».
> * «Ты можешь мне доверять».
> * «Я тоже хочу домой».
> * «Почему ты не отвечаешь?»
>
> Необычные фразы:  
>
> * «Здесь слишком тихо».
> * «Ты не должен был меня видеть».
> * «Я помню твой голос».
> * «Ты говорил это раньше».
> * «Сколько вас пришло?»
> * «Мне нравится этот голос».
> * «Можно я возьму его?»
> * «Я почти научился».
>
> **Слушатель**  
>
> * «Тихо…»
> * «Я слышу».
> * «Где ты?»
> * «Не двигайся».
> * «Ещё раз».
> * «Громче».
> * «Я рядом».
> * «Ты дышишь слишком громко».
>
> **Дежурный**  
>
> * «Ваш ключ, сэр».
> * «Пожалуйста, не задерживайтесь в коридоре».
> * «Ваш этаж уже выбран».
> * «Лифт скоро прибудет».
> * «Гости должны оставаться в своих номерах».
> * «Вам не сюда».
> * «Мы уже закрываемся».
> * «Вы забыли кое-что».
>
> **Мать**  
>
> * «Где мой малыш?»
> * «Он опять убежал».
> * «Ты видел его?»
> * «Он не любит темноту».
> * «Не оставляй его одного».
> * «Я слышу его».
> * «Он совсем рядом».
> * «Почему он не отвечает?»

From the extended script:

> **ДОПОЛНИТЕЛЬНЫЕ РЕПЛИКИ ПОСТОЯЛЬЦА**  
> **Голос Даниэля**  
>
> * «Я здесь».
> * «Ты забыл кое-что».
> * «Мы уже встречались».
> * «Не оставляй меня».
> * «Ты ведь знаешь, кто я».
> * «Открой дверь».
> * «Мне холодно».
> * «Я хочу домой».
> * «Ты меня слышишь?»
> * «Я всё ещё здесь».
>
> **Голос Сары**  
>
> * «Даниэль, подожди».
> * «Мне нужна помощь».
> * «Я нашла выход».
> * «Не верь Томасу».
> * «Я не хочу оставаться здесь».
> * «Ты обещал».
> * «Я знаю, что ты рядом».
> * «Посмотри на меня».
> * «Я настоящая».
> * «Пожалуйста, не уходи».
>
> **Голос Эллиота**  
>
> * «Я нашёл кое-что».
> * «Иди сюда».
> * «Тут безопасно».
> * «Я один».
> * «Дверь открыта».
> * «Я видел тебя».
> * «Не смотри наверх».
>
> **Голос неизвестного человека**  
>
> * «Здесь кто-нибудь есть?»
> * «Я не могу найти выход».
> * «Сколько времени прошло?»
> * «Вы тоже слышите это?»
> * «Почему здесь так много комнат?»
> * «Я уже был в этом номере».
> * «Мне кажется, он меня знает».

**When they may play** `[ADDED]`. The Guest: D3.4. The Listener: once per meeting, whispered. The Duty: once per meeting. The Mother: on floor 8 only, at most four in a visit, sung or half spoken. Lines that stand in both lists are recorded once.

---

# PART E. THE SCRIPT

**The main text of the game.** Scene numbers are the owner's. "Build notes" under a scene are `[ADDED]`. Rules for playing dialogue: C10. Before building any scene, read its whole quote block, conditions included.

**Order of play**

| Ring (B3) | Scenes | Free exploration in between |
|---|---|---|
| 1 | Opening · 0.1 to 0.5 · 1.1 to 1.7 | Floor 1, floor 9 first half |
| 2 | 2.1 to 2.5 · E10.1 (206) · E10.2 (412) | Floors 2, 3, 4 |
| 3 | 3.1 · 3.2 · 3.3 · 3.4 · 3.5 · E10.3 | Floor 9 second half, B-12 |
| 4 | 3.6 · 4.1 to 4.5 · E10.4 | Floors 5, 6, 8 |
| 5 | E6 (713) | Floor 7 |
| 6 | 5.1 to 5.5 · 5.3a · E10.5 | Floor 10 |
| 7 | 6.0 · 6.1 · 6.2 | Floor 11 |
| 8 | 6.3 to 6.7 · 7.1 · 7.1a · 7.2 · 7.3 | Floor 0, then up |

## E1. Opening and Prologue

### Opening montage

> Тогда лучше вообще не показывать ничего сверхъестественного. Пусть начало выглядит как обычная история заброшенного отеля.  
> Начальная заставка:  
>
> * Старые фотографии отеля в период его расцвета.
> * Короткие кадры ресторана, бассейна, коридоров и номеров.
> * Газетная вырезка: «Отель Bellmont закрыт после технической аварии. Все дальнейшие расследования прекращены».
> * Кадр заброшенного здания снаружи, снятый в 2003 году.
> * Машина с группой специалистов едет по узкой дороге к острову.
>
> На фоне звучит спокойный голос из радиоприёмника:  
> «Объект не использовался почти девять лет. Ваша задача — провести первичное обследование, проверить состояние инженерных систем и подготовить здание к демонтажу».  
> **HOTEL BELLMONT**  
> После этого игрок оказывается внутри машины вместе с остальными членами команды.  

**Build notes.** 60 to 75 s, can be skipped after the first time. The drive after it can't be skipped (the owner's wish, 25 Dec 2026).

| Shot | Seconds | Picture |
|---|---|---|
| 1 | 0–14 | Four or five photographs from the 1970s and 80s, warm and a little faded, slow push in |
| 2 | 14–30 | Short film clips in 8 mm colour: restaurant, pool, corridor, room. People in them, always seen from behind or far off |
| 3 | 30–38 | The newspaper cutting, readable for 5 s |
| 4 | 38–46 | The building in 2003, grey, one steady shot |
| 5 | 46–62 | The car from above, narrow road, rain, sea on both sides |
| 6 | 62–72 | Title on black: HOTEL BELLMONT |

The dispatcher speaks while the car drives (shot 5) and ends under the title. He is on a hand-held radio, calm, a little bored. **Before him a narrator** (the owner's wish, 24 Dec 2026; his voice alone, no radio), each sentence over its own picture. `[ДОБАВЛЕНО]` Shot 1: «Отель «Беллмонт» открылся в 1968 году на острове у берегов Шотландии.» Shot 2: «Одиннадцать этажей под землёй: ресторан, бассейн, кинотеатр, восемьдесят шесть номеров.» «Сюда приезжали, чтобы забыть о внешнем мире.» Shot 3: «В 1994 году отель внезапно закрылся.» Shot 4: «Вас зовут Даниэль Морроу.» «Вам тридцать четыре года, вы инженер.» Shot 5: «Сегодня ночью вы едете туда в составе группы из четырёх человек.» **Nothing supernatural, not even a hint.** No long figure in a photograph, no odd sound. Later (1.5, 5.5) the player sees some of these same photographs again, and then there *is* somebody in the background.

### Scene 0.1

> **ПРОЛОГ**  
>
> **СЦЕНА 0.1 — ДОРОГА**  
> Место: дорога к острову, ночь.  
> Продолжительность: примерно 4–6 минут.  
> Управление: ограниченное, игрок может осматривать салон и смотреть в окна.  
> **Начало**  
> Камера находится на заднем сиденье автомобиля. За окном дождь. Машина движется по узкой дороге. Радио ловит старую музыку.  
> **Эллиот:** — Слушайте, а кто-нибудь вообще знает, почему этот отель закрыли?  
> **Томас:** — В документах всё написано.  
> **Эллиот:** — Я спрашиваю не про официальную версию.  
> **Сара:** — А ты читал неофициальную?  
> **Эллиот:** — Конечно. Пожар, авария, массовое исчезновение, какие-то эксперименты. Даже история про подземную военную базу есть.  
> **Томас:** — Большинство этих историй придумали журналисты.  
> **Эллиот:** — Значит, ты знаешь настоящую историю?  
> **Томас:** — Я знаю, что нам платят за техническое обследование, а не за расследование городских легенд.  
> Даниэль смотрит на старую фотографию отеля, лежащую рядом с ним.  
> **Даниэль:** — Здесь написано, что первоначально отель был рассчитан на четыреста гостей.  
> **Сара:** — А сейчас?  
> **Даниэль:** — Восемьдесят шесть номеров. Одиннадцать подземных уровней.  
> **Эллиот:** — Восемьдесят шесть номеров под землёй. Просто замечательно.  
> **Дополнительные реплики**  
> Запускаются случайно, если игрок продолжает осматривать салон.  
> **Сара:** — Ты когда-нибудь работал на подобных объектах?  
> **Даниэль:** — Не на таких.  
> **Сара:** — Хорошо. Значит, будем учиться вместе.  
> Другой вариант:  
> **Эллиот:** — Надеюсь, там хотя бы есть нормальный кофе.  
> **Томас:** — Мы там не отдыхаем.  
> **Эллиот:** — Я уже понял, спасибо.  

**Second part of the ride** (from the first full script, scene 1, complete). It plays after the first part and **before** the strange signal.

> **Сцена 1. Дорога к отелю**  
> Ночь. Сильный дождь. Машина едет по узкой дороге вдоль скал. Вдалеке виден старый комплекс.  
> **Эллиот:** — Ну и место вы выбрали.  
> **Томас:** — Ты видел фотографии. Знал, куда едешь.  
> **Эллиот:** — На фотографиях оно не выглядело настолько… мёртвым.  
> **Сара:** — Отель закрыт почти десять лет. Чего ты ожидал?  
> **Эллиот:** — Не знаю. Заброшенное здание. Разбитые окна. Плесень. А не целый подземный город.  
> **Даниэль:** — По документам большая часть комплекса находится под скалой. Снаружи мы видим только административную часть.  
> **Томас:** — Наша задача простая. Проверить состояние инженерных систем, составить технический отчёт и подготовить объект к демонтажу.  
> **Сара:** — И выяснить, почему предыдущая группа обследования не закончила работу.  
> Пауза.  
> **Эллиот:** — А вот это в документах звучало гораздо менее интересно.  
> **Томас:** — Они покинули объект. Не драматизируй.  
> **Сара:** — Трое из пяти не вернулись.  
> **Томас:** — Мы не знаем, что произошло.  

> **Событие: первый странный сигнал**  
> Радио внезапно переключается на другую частоту.  
> **Женский голос по радио:** — Добрый вечер, дорогие гости. Администрация отеля напоминает…  
> Шум.  
> **Женский голос:** — …пожалуйста, не покидайте свои номера после одиннадцати часов.  
> Радио возвращается к музыке.  
> **Эллиот:** — Это что сейчас было?  
> **Томас:** — Радиопомехи.  
> **Сара:** — У нас радио даже не подключено.  
> Томас ничего не отвечает.  

> **Условие завершения**  
> Машина останавливается перед отелем. Двери открываются автоматически.  

**Then, as the car stops** (end of the first full script's scene 1):

> Машина останавливается перед главным входом.  
> **Эллиот:** — Ребята…  
> **Даниэль:** — Что?  
> **Эллиот:** — У нас там свет.  
> Главные двери отеля освещены изнутри.  

**Build notes.**

- **Order** (since 25 Dec 2026 about 3½ minutes, the owner's wish: one optional talk, shorter pauses): main talk · photograph · optional lines · second part · 20 s of rain and music · the signal · silence · the lights. The strange signal is the first odd thing in the game, and it comes in the last minute.
- **The unplugged radio:** after Sara's line the player can look down between the front seats. The aerial wire hangs loose, and so does the plug. No prompt.
- Player on the back seat beside Sara. Thomas drives, Elliot in front. View limited to about 200°.
- The photograph is the same picture as shot 1 of the montage.
- A first look at the hotel through the wet windscreen: warm light in the upper windows, one after another, as if someone walked through the rooms.

### Scene 0.2

> **СЦЕНА 0.2 — ГЛАВНЫЙ ВХОД**  
> Место: главный вход.  
> Управление: свободное передвижение.  
> Игрок может осмотреть фасад.  
> **Контекстные реплики**  
> Если игрок смотрит на окна:  
> **Сара:** — Странно. Я думала, здесь всё будет заколочено.  
> Если игрок смотрит на главный вход:  
> **Эллиот:** — Двери открыты. Это хороший знак?  
> **Томас:** — Это просто двери.  
> Если игрок задерживается на улице:  
> **Томас:** — Даниэль, не задерживайся. Нам нужно закончить до утра.  
> **Вход**  
> Двери открываются. Внутри тепло. Слышен тихий звон посуды из ресторана.  
> **Эллиот:** — Подождите. Вы тоже это слышите?  
> **Сара:** — Что?  
> **Эллиот:** — Посуда. Кто-то работает на кухне.  
> **Томас:** — Вероятно, система воспроизведения старых записей.  
> **Даниэль:** — Для чего?  
> **Томас:** — Не знаю.  

**Build notes.** The dish sound really comes from floor 2, up the dumb waiter. When the player reaches the dish room later, a tray stands there, still wet. The clock in the hall shows 22:43 from the first moment and never moves.

### Scene 0.3

> **СЦЕНА 0.3 — РЕСЕПШЕН**  
> Место: главное лобби.  
> **Постановка**  
>
> * На стойке свежие цветы.
> * Часы показывают 22:43.
> * На столе лежит раскрытая книга регистрации.
> * За стойкой стоит регистратор.
> * Он не моргает во время первой части разговора.
>
> **Основной диалог**  
> **Регистратор:** — Добрый вечер.  
> **Томас:** — Добрый вечер. Мы из технической группы. Нас должны были предупредить.  
> **Регистратор:** — Разумеется.  
> **Томас:** — Мы прибыли для обследования здания.  
> **Регистратор:** — Четыре гостя?  
> **Томас:** — Четыре человека. Не гости.  
> Регистратор медленно перелистывает страницы книги.  
> **Регистратор:** — Конечно.  
> **Сара:** — Здесь кто-нибудь ещё работает?  
> **Регистратор:** — В данный момент — нет.  
> **Эллиот:** — А кто включил свет?  
> Регистратор смотрит на Эллиота.  
> **Регистратор:** — Свет включается автоматически.  
> **Эллиот:** — Понятно.  
> **Регистратор:** — Ваш номер уже подготовлен.  
> **Даниэль:** — Какой номер?  
> **Регистратор:** — Семьсот тринадцать.  
> **Сара:** — Здесь вообще есть седьмой этаж?  
> Регистратор поворачивает голову к ней.  
> **Регистратор:** — Для вас — есть.  
> Пауза 3 секунды.  
> **Томас:** — Нам нужен доступ к техническому сектору.  
> **Регистратор:** — Лифты находятся справа. Пожалуйста, не пользуйтесь служебным лифтом после полуночи.  
> **Эллиот:** — Почему?  
> **Регистратор:** — Он не всегда возвращается на тот же этаж.  
> Регистратор смотрит вверх.  
> **Регистратор, шёпотом:** — Вы опоздали.  
> **Даниэль:** — Что?  
> **Регистратор:** — Ничего. Приятного проживания.  
> Камера на секунду отворачивается. Когда игрок снова смотрит на стойку, регистратора нет.  
> **Альтернативная реакция**  
> Если игрок подходит к стойке после исчезновения:  
> **Даниэль:** — Эй? Здесь кто-нибудь есть?  
> Из-за стойки слышится тихий голос.  
> **Регистратор:** — Мы всегда здесь.  
> Но самого регистратора не видно.  
> **Событие при повторном посещении**  
> При первом возвращении к стойке книга регистрации оказывается закрытой.  
> При втором возвращении появляется новая строка:  
> **MORROW, DANIEL — ROOM 713 — OCCUPIED**  
> Если игрок осматривает запись:  
> **Даниэль, тихо:** — Я ведь ещё не регистрировался…  

**Also from the first two versions** (staging only, no extra lines): he **smiles** while he talks. Before «Вы опоздали» he looks up at the ceiling slowly, and the smile disappears. That is the game's title in one gesture, so give it 2 full seconds and total silence.

**Build notes.** He never blinks before «Ваш номер уже подготовлен», and blinks once right after it. While nobody looks, he is simply not there: switch him off when the desk is out of view, never fade. The ceiling above the desk is 4.2 m up and dark. There is nothing there.

### Scene 0.4

> **СЦЕНА 0.4 — ПОЛУЧЕНИЕ СХЕМЫ**  
> Место: стойка технического обслуживания.  
> Томас передаёт Даниэлю папку.  
> **Томас:** — Вот документы. Здесь схема этажей, расположение щитов, вентиляции и служебных проходов.  
> **Даниэль:** — Она неполная.  
> **Томас:** — Другой у нас нет.  
> **Сара:** — Сколько помещений отмечено?  
> **Даниэль:** — Примерно половина.  
> **Томас:** — Остальное добавишь по ходу работы.  
> **Эллиот:** — Главное, не потеряйся. Я не собираюсь искать тебя в этих подземных лабиринтах.  
> **Игровая механика**  
> Игрок открывает схему.  
> На ней отображаются:  
>
> * 11 предполагаемых уровней;
> * известные помещения;
> * лифты;
> * лестницы;
> * электрические щиты;
> * вентиляционные шахты;
> * заблокированные двери.
>
> Уровень 0 отсутствует.  
> **Первая аномалия карты**  
> После закрытия схемы и повторного открытия игрок видит маленькую отметку в комнате 713.  
> **Даниэль:** — Странно.  
> **Сара:** — Что?  
> **Даниэль:** — На карте появилась комната.  
> **Сара:** — Где?  
> **Даниэль:** — Семьсот тринадцать.  
> **Сара:** — Даниэль, не начинай.  
> Если игрок снова открывает карту, отметка исчезает.  

**Build notes.** This teaches the map (C1) with no tutorial text. The first closing and opening of the plan is guaranteed by Thomas's folder flap: it falls shut by itself. Daniel says «Так, всё, я выхожу» here when he puts the folder away, so that the Guest can use the line later (D3.1 state 3, EV-14).

### Scene 0.5

> **СЦЕНА 0.5 — РАЗДЕЛЕНИЕ КОМАНДЫ**  
> Место: возле лифтов.  
> **Томас:** — Разделимся. Эллиот, остаёшься на ресепшене. Проверь связь и камеры.  
> **Эллиот:** — Принято.  
> **Томас:** — Сара, идёшь с Даниэлем. Нужно проверить нижний распределительный щит.  
> **Сара:** — Хорошо.  
> **Томас:** — Я осмотрю административные помещения.  
> **Даниэль:** — Долго не задерживайся.  
> **Томас:** — Не беспокойся.  
> Томас уходит.  
> **Дополнительная реплика**  
> Если игрок не следует за Сарой:  
> **Сара:** — Даниэль? Мы идём?  
> После длительной задержки:  
> **Сара:** — Я бы предпочла не оставаться здесь слишком долго.  

**Radio check** (from the first full script, scene 3), as Daniel and Sara walk to the lift:

> **Эллиот по рации:** — Проверка связи. Даниэль, слышишь?  
> **Даниэль:** — Слышу.  

**Thomas gives him the multimeter**, before he leaves:

> **Томас:** — Даниэль, возьми мультиметр. Нужно проверить распределительный щит.  

**At the lift door**, while waiting for the cabin (first full script, scene 3):

> Они подходят к лифту.  
> **Сара:** — Ты заметил, что здесь нет пыли?  
> **Даниэль:** — Заметил.  
> **Сара:** — Отель закрыли в девяносто четвёртом.  
> **Даниэль:** — Возможно, кто-то поддерживал здание.  
> **Сара:** — Десять лет?  

**Build notes.** The rest of old scene 3 is replaced: Thomas goes to the administration offices, not down.

---

## E2. Глава 1. Первые признаки

> **ГЛАВА 1 — ПЕРВЫЕ ПРИЗНАКИ**  

### Scene 1.1

> **СЦЕНА 1.1 — ЛИФТ**  
> Даниэль и Сара заходят в пассажирский лифт.  
> **Сара:** — Ты заметил регистратора?  
> **Даниэль:** — Да.  
> **Сара:** — Что-то с ним не так.  
> **Даниэль:** — Он просто странный.  
> **Сара:** — Он смотрел на нас так, будто знал, что мы придём.  
> **Даниэль:** — Возможно, его предупредили.  
> Лифт начинает движение.  
> **Сара:** — Кстати, ты слышал про предыдущую группу?  
> **Даниэль:** — Да.  
> **Сара:** — Я читала их отчёт. Последняя запись была сделана в этом лифте.  
> **Даниэль:** — Что там было?  
> **Сара:** — Всего одна фраза.  
> **Даниэль:** — Какая?  
> **Сара:** — «Мы не одни».  
> Лифт останавливается.  
> **Голос из динамика:** — Добро пожаловать домой.  
> Сара смотрит на динамик.  
> **Даниэль:** — Ты слышала?  
> **Сара:** — Да.  
> **Голос из динамика:** — Добро пожаловать домой, Даниэль.  
> Пауза.  
> **Сара:** — Он назвал твоё имя.  
> **Скрытая реплика**  
> Если игрок смотрит на динамик более пяти секунд:  
> **Голос из динамика, почти неслышно:** — Я тебя помню.  

**Build notes.** 45 s ride with real floor marks passing. The speaker is a small brass grille above the door, at the ceiling. «Я тебя помню» is true (A4.2).

### Scene 1.2

> **СЦЕНА 1.2 — НИЖНИЙ ТЕХНИЧЕСКИЙ УРОВЕНЬ**  
> Место: технический этаж.  
> Даниэль проверяет электрический щит.  
> **Сара:** — Я осмотрю соседнюю комнату.  
> **Даниэль:** — Хорошо. Держи связь.  
> **Сара:** — Всегда.  
> Игрок получает управление.  
> **Объекты для осмотра**  
> **Старый телефон**  
> Если игрок поднимает трубку:  
> Слышно дыхание.  
> **Неизвестный голос:** — Ты пришёл.  
> Затем короткие гудки.  
> **Электрический щит**  
> На крышке надпись:  
> DO NOT RESTORE POWER TO B-12.  
> Если игрок читает надпись:  
> **Даниэль:** — Почему нельзя включать B-12?  
> **Сара по рации:** — Что такое B-12?  
> **Даниэль:** — Не знаю. Здесь предупреждение.  
> **Сара:** — Тогда пока не трогай.  
> **Событие: пропажа сигнала**  
> После проверки щита связь на несколько секунд пропадает.  
> **Сара по рации:** — Даниэль?  
> **Даниэль:** — Слышу.  
> **Сара:** — Ты сейчас в комнате?  
> **Даниэль:** — Да.  
> **Сара:** — Хорошо. Я тоже.  
> **Даниэль:** — Что значит «тоже»?  
> Пауза.  
> **Сара:** — Ничего. Я оговорилась.  

**Build notes.** The panel is a small repair: measure, change one fuse, close the main switch. It lights floors 2, 3 and 4 (B3). Sara really is in the next room. «Я тоже» is heard on the radio, and the player who walks over finds her facing the wall, reading a label.

The harmless rat from D4.3 runs over a duct before the phone is found.

### Scene 1.3

> **СЦЕНА 1.3 — ЖУРНАЛ ОБСЛУЖИВАНИЯ**  
> Условие: игрок обнаруживает стол с документами.  
> На столе несколько журналов. Один открыт на последней странице.  
> **Текст документа**  
> **BELLMONT HOTEL**  
> **MAINTENANCE LOG**  
> **14 OCTOBER 1994**  
> 08:15 — Проверка вентиляции завершена.  
> 09:40 — Поступила жалоба из номера 713.  
> 11:20 — Персоналу запрещено пользоваться коридором B-12.  
> 14:05 — Зафиксированы голоса в вентиляционной шахте.  
> 18:30 — Управляющий распорядился отключить служебный лифт.  
> 22:15 — Поступил звонок из номера 713.  
> 22:17 — Номер 713 отсутствует в системе регистрации.  
> **Диалог**  
> **Даниэль по рации:** — Томас, у тебя есть информация о номере 713?  
> **Томас:** — Нет. Откуда ты взял этот номер?  
> **Даниэль:** — Из журнала.  
> **Томас:** — Оставь документы. Не трать время.  
> **Даниэль:** — Почему?  
> **Томас:** — Потому что это не имеет отношения к нашей работе.  
> **Даниэль:** — Странно, что ты так говоришь.  
> **Томас:** — Даниэль. Просто продолжай обследование.  
> **Если игрок продолжает исследовать документы**  
> На обратной стороне журнала находится маленькая записка:  
> НЕ ОТВЕЧАЙТЕ, ЕСЛИ ВАШ ГОЛОС ЗОВЁТ ВАС ИЗ ДРУГОЙ КОМНАТЫ.  
> **Сара:** — Это уже не смешно.  

### Scene 1.4

> **СЦЕНА 1.4 — ПЕРВЫЙ ЗВОНОК**  
> Условие: игрок заканчивает осмотр помещения.  
> Телефон на столе звонит.  
> Один раз.  
> Пауза.  
> Второй раз.  
> Игрок может ответить или проигнорировать звонок.  
> **Вариант А — игрок отвечает**  
> **Неизвестный голос:** — Томас…  
> **Даниэль:** — Кто это?  
> **Неизвестный голос:** — Томас, ты меня слышишь?  
> **Даниэль:** — Кто говорит?  
> **Неизвестный голос:** — Я здесь. Помоги мне.  
> **Даниэль:** — Где ты?  
> **Неизвестный голос:** — Внизу.  
> **Даниэль:** — На каком этаже?  
> **Неизвестный голос:** — Ты знаешь.  
> Три удара по металлической поверхности.  
> **Неизвестный голос:** — Не открывай дверь.  
> Звонок заканчивается.  
> **Вариант Б — игрок не отвечает**  
> Телефон продолжает звонить.  
> Через некоторое время звонок прекращается.  
> Из динамика рации раздаётся голос:  
> **Неизвестный голос:** — Ты не ответил.  
> Пауза.  
> **Неизвестный голос:** — Невежливо.  
> **После события**  
> **Сара:** — Это был человек?  
> **Даниэль:** — Не знаю.  
> **Сара:** — Он назвал Томаса.  
> **Даниэль:** — Да.  
> **Сара:** — Нужно рассказать ему.  

**Build notes.** The voice is Robert, Thomas's brother (7.1). «Три удара по металлической поверхности» is the first of the three knocks: use one recording, unchanged, all through the game.

### Scene 1.5

> **СЦЕНА 1.5 — КОМНАТА ПЕРСОНАЛА**  
> Место: комната отдыха сотрудников.  
> Игрок входит в помещение. На столе чашка кофе. Пар ещё поднимается.  
> **Сара:** — Здесь кто-то был.  
> **Даниэль:** — Возможно, регистратор.  
> **Сара:** — Кофе горячий.  
> Она касается чашки.  
> **Сара:** — Совсем горячий.  
> **Даниэль:** — Значит, кто-то недавно здесь находился.  
> **Сара:** — Или всё это время находился.  
> **Фотография**  
> Игрок осматривает фотографию персонала.  
> **Сара:** — Посмотри на задний план.  
> **Даниэль:** — Что там?  
> **Сара:** — Слева от двери.  
> На фотографии стоит высокая фигура.  
> **Сара:** — Это сотрудник?  
> **Даниэль:** — Не похоже.  
> **Сара:** — Посмотри на руки.  
> Игрок приближает фотографию.  
> **Сара:** — Они слишком длинные.  
> **Даниэль:** — Может быть, дефект фотографии.  
> **Сара:** — Да. Конечно.  
> Она отворачивается.  
> **Повторный осмотр фотографии**  
> Если игрок возвращается к фотографии:  
> **Даниэль:** — Подожди…  
> Фигура на фотографии теперь стоит ближе к камере.  
> Никакого диалога. Только тихий звук щелчка суставов.  

**Build notes.** This is also the first safe place (C8). The photograph hangs beside the door. On the second look the figure has come one row closer. No sound but the joints.

### Scene 1.6

> **СЦЕНА 1.6 — ГОЛОС ЭЛЛИОТА**  
> Условие: игрок выходит из комнаты персонала.  
> Из соседнего помещения слышится голос Эллиота.  
> **Голос Эллиота:** — Даниэль? Сара?  
> **Сара:** — Эллиот?  
> **Голос Эллиота:** — Да. Идите сюда.  
> **Даниэль:** — Ты же на ресепшене.  
> **Голос Эллиота:** — Я нашёл кое-что. Вам нужно посмотреть.  
> **Сара:** — Эллиот, скажи, что ты видишь.  
> Пауза.  
> **Голос Эллиота:** — Вас.  
> Слышится тихое дыхание.  
> **Сара, шёпотом:** — Даниэль, не отвечай.  
> Из вентиляции:  
> **Голос Эллиота:** — Почему вы не идёте?  
> Игрок может подойти к двери.  
> Если подходит:  
> **Голос Эллиота:** — Я знаю, что вы там.  
> Дверь медленно приоткрывается.  
> За ней никого нет.  
> Сверху слышится КЛАК.  
> Игрок может увидеть Постояльца на потолке на короткий момент. Он не атакует.  
> **Сара:** — Даниэль. Уходим.  
> **Если игрок задерживается**  
> **Голос Эллиота:** — Сара…  
> Пауза.  
> **Голос Эллиота:** — Ты ведь знаешь, что это не он.  
> Затем тишина.  

**Build notes.** After «Уходим» Sara goes back up to help Elliot with the switchboard. From here to 2.1 the player is alone, with her on the radio.

### Scene 1.7

> **СЦЕНА 1.7 — ПЕРВОЕ ПОЯВЛЕНИЕ ПОСТОЯЛЬЦА**  
> Место: коридор жилого сектора.  
> В конце коридора стоит высокая фигура.  
> **Звуковая постановка**  
>
> 1. Сначала практически полная тишина.
> 2. Затем едва слышное царапанье.
> 3. Один щелчок суставов.
> 4. Фигура медленно поднимает голову.
> 5. Свет в коридоре слегка мерцает.
>
> **Даниэль:** — Сара?  
> **Сара по рации:** — Я здесь.  
> **Даниэль:** — Передо мной кто-то стоит.  
> **Сара:** — Человек?  
> **Даниэль:** — Не думаю.  
> Фигура наклоняет голову.  
> КЛАК.  
> Она исчезает за углом.  
> **Сара:** — Даниэль, не приближайся.  
> **Даниэль:** — Я его видел.  
> **Сара:** — Кого?  
> **Даниэль:** — Не знаю.  
> Игрок может подойти к месту, где стояла фигура.  
> **Событие при приближении**  
> Из вентиляции слышится голос Сары.  
> **Голос Сары:** — Даниэль…  
> **Настоящая Сара по рации:** — Я здесь. Не отвечай.  
> **Голос Сары:** — Даниэль, пожалуйста.  
> **Настоящая Сара:** — Я не говорю!  
> Пауза.  
> **Голос Сары:** — Я знаю, что ты слышишь меня.  
> После этого игрок может продолжить исследование.  

**Build notes.** The corridor of the staff bunks on floor 9 (A4.4). It is off the direct way, so some players miss it. The figure stands 14 m away and is gone before anyone can reach it.

---

## E3. Глава 2. Жилой сектор

> **ГЛАВА 2 — ЖИЛОЙ СЕКТОР**  

### Scene 2.1

> **СЦЕНА 2.1 — КОРИДОР НОМЕРОВ**  
> Место: третий этаж, жилой сектор.  
> Условие: игрок впервые попадает в жилой сектор.  
> Даниэль и Сара идут по длинному коридору. На стенах старые картины, двери с номерами, небольшие лампы. Некоторые двери приоткрыты.  
> **Сара:** — Здесь всё выглядит… нормально.  
> **Даниэль:** — Ты ожидала чего-то другого?  
> **Сара:** — Не знаю. После всего, что мы видели, я ожидала хотя бы следы разрушений.  
> **Даниэль:** — Может, этот этаж просто хорошо сохранился.  
> **Сара:** — Или кто-то поддерживает его в таком состоянии.  
> Они проходят мимо номера 302.  
> **Сара:** — Подожди.  
> **Даниэль:** — Что?  
> **Сара:** — Слышишь?  
> За дверью слышится телевизор.  
> **Телевизор:** — Добрый вечер, дорогие гости. Надеемся, ваше пребывание в Bellmont Hotel проходит приятно…  
> **Даниэль:** — Телевизор работает.  
> **Сара:** — В номере?  
> **Даниэль:** — Похоже на то.  
> Игрок может открыть дверь.  
> **Если игрок открывает дверь**  
> В комнате никого нет. Телевизор показывает старую запись рекламного ролика отеля.  
> **Телевизор:** — Bellmont Hotel. Ваш дом вдали от дома.  
> Камера на экране показывает коридор.  
> **Даниэль:** — Странно.  
> **Сара:** — Что?  
> **Даниэль:** — Посмотри на экран.  
> На экране коридор пустой. Затем в глубине появляется высокая фигура.  
> **Телевизор:** — Мы всегда рады новым гостям.  
> Экран выключается.  
> **Если игрок не открывает дверь**  
> После нескольких секунд:  
> **Голос из комнаты:** — Вы можете войти.  
> Пауза.  
> **Голос:** — Я вас ждал.  

**Another television, on floor 3 or 4** (first full script, scene 6), heard through a closed door:

> Коридор с десятками одинаковых дверей. На стенах старые таблички. Игрок слышит телевизор за одной из дверей.  
> **Телевизор:** — …и напоминаем нашим гостям, что время завтрака заканчивается в десять часов…  

**Build notes.** Sara is with Daniel until room 302. Then they split up to go faster: she takes the odd numbers, he the even ones. All later talk is by radio. The figure on the screen stands in **this** corridor, outside **this** door. When the player looks out, it is empty.

### Scene 2.2

> **СЦЕНА 2.2 — НОМЕР 306**  
> Условие: игрок входит в номер 306.  
> На столе стоит старый телевизор. На кровати аккуратно сложено одеяло. Ванная комната закрыта.  
> **Даниэль:** — Номер 306.  
> **Сара по рации:** — Я только что прошла мимо него.  
> **Даниэль:** — И?  
> **Сара:** — Он был закрыт.  
> **Даниэль:** — Я внутри.  
> **Сара:** — Это невозможно. Я проверила дверь.  
> Телевизор включается.  
> **Телевизор, голос Даниэля:** — Сара, я здесь.  
> **Сара по рации:** — Что?  
> **Телевизор:** — Сара, открой дверь.  
> **Даниэль:** — Выключись.  
> Телевизор продолжает работать.  
> **Телевизор, голос Даниэля:** — Мне страшно.  
> **Сара:** — Даниэль, выйди оттуда.  
> На экране появляется изображение самой комнаты. Камера показывает Даниэля со спины.  
> **Телевизор:** — Не оставляй меня здесь.  
> В изображении за Даниэлем появляется высокая фигура.  
> Игрок оборачивается. Никого нет.  
> **Сара:** — Даниэль?  
> **Даниэль:** — Я в порядке.  
> **Сара:** — Ты уверен?  
> **Даниэль:** — Нет.  
> **Дополнительное событие**  
> Если игрок выключает телевизор, через несколько секунд он снова включается.  
> На экране уже нет изображения. Только чёрный фон.  
> **Голос Даниэля:** — Ты всё ещё здесь?  

**Build notes.** The picture from behind is a live second camera, at ceiling height in the corner. When the player turns round there is nothing in that corner. No camera either.

### Scene 2.3

> **СЦЕНА 2.3 — НОМЕР 311: ЧЕЛОВЕК НА КРОВАТИ**  
> Игрок входит в номер. На кровати лежит человек под одеялом.  
> **Даниэль:** — Эй. Вы меня слышите?  
> Никакого ответа.  
> **Даниэль:** — Мы из технической группы. Нам нужна помощь.  
> **Человек:** — Вы не должны были приходить.  
> **Даниэль:** — Кто вы?  
> **Человек:** — Он услышал вас.  
> **Даниэль:** — Кто?  
> **Человек:** — Тот, кто живёт здесь.  
> **Даниэль:** — Вы сотрудник отеля?  
> **Человек:** — Я был.  
> **Даниэль:** — Что здесь произошло?  
> Человек начинает медленно поворачивать голову под одеялом.  
> **Человек:** — Вы всё ещё можете уйти.  
> **Даниэль:** — Где выход?  
> **Человек:** — Он покажет вам.  
> Одеяло медленно опускается. Под ним никого нет.  
> Из ванной комнаты слышится голос того же человека.  
> **Голос:** — Только не пользуйтесь лифтом.  
> Дверь ванной закрывается сама.  
> **Документ в комнате**  
> **ЛИЧНЫЕ ЗАМЕТКИ СОТРУДНИКА**  
> 11 октября 1994 года.  
> Я больше не сплю в своей комнате.  
> Каждую ночь кто-то ложится на соседнюю кровать.  
> Я слышу дыхание.  
> Иногда оно совпадает с моим.  
> Вчера я проснулся и увидел, что одеяло лежит на мне, хотя я стоял возле двери.  

**When the player comes back to 311 later** (from the first full script, scene 7): breathing from the corner, and once, behind them:

> В углу комнаты слышится дыхание.  
> **Голос за спиной:** — Вы не должны были приходить.  
> Игрок оборачивается. Комната пуста.  

### Scene 2.4

> **СЦЕНА 2.4 — ПЕРВОЕ ИССЛЕДОВАНИЕ ПОСТОЯЛЬЦА**  
> Условие: игрок достигает конца жилого коридора.  
> В конце коридора стоит высокая фигура. Она почти полностью скрыта в тени.  
> **Даниэль:** — Сара?  
> **Сара по рации:** — Я здесь.  
> **Даниэль:** — Передо мной кто-то стоит.  
> **Сара:** — Человек?  
> **Даниэль:** — Не думаю.  
> Фигура слегка наклоняет голову.  
> КЛАК.  
> **Сара:** — Не подходи.  
> Фигура медленно поднимает одну руку. Пальцы слишком длинные.  
> **Даниэль:** — Что это такое?  
> **Сара:** — Я не знаю.  
> Фигура исчезает за дверью.  
> **Даниэль:** — Я его видел.  
> **Сара:** — Тогда давай просто уйдём.  
> Сверху слышится царапанье.  
> **Голос Сары из вентиляции:** — Даниэль…  
> **Настоящая Сара:** — Я здесь. Не отвечай.  
> **Голос Сары:** — Мне нужно тебе кое-что показать.  
> **Настоящая Сара:** — Даниэль, пожалуйста, не слушай.  
> Слышится несколько быстрых щелчков.  
> **Голос Сары:** — Я знаю, что ты меня слышишь.  
> **Если игрок остаётся**  
> Постоялец появляется на потолке в нескольких метрах от игрока.  
> Он не атакует.  
> Он просто смотрит.  
> Через несколько секунд исчезает.  
> **Сара:** — Ты ещё там?  
> **Даниэль:** — Да.  
> **Сара:** — Тогда уходи. Сейчас.  

**Build notes.** If the player saw 1.7, begin at «Фигура медленно поднимает одну руку» and leave out the first exchange. This is the first page of the field notes (C2).

### Scene 2.5

> **СЦЕНА 2.5 — КОМНАТА 713**  
> Условие: игрок обнаруживает дверь 713.  
> Дверь выглядит совершенно обычной. Но вокруг неё нет пыли, а номер написан другим шрифтом.  
> **Даниэль по рации:** — Томас, я нашёл номер 713.  
> **Томас:** — Где?  
> **Даниэль:** — В жилом секторе.  
> **Томас:** — Такого номера нет.  
> **Даниэль:** — Он прямо передо мной.  
> **Томас:** — Не открывай.  
> **Даниэль:** — Почему?  
> Пауза.  
> **Томас:** — Просто не открывай.  
> **Даниэль:** — Ты знаешь, что там?  
> **Томас:** — Даниэль, отойди от двери.  
> Из-за двери слышится голос Даниэля.  
> **Голос Даниэля:** — Томас, открой мне.  
> **Даниэль:** — Это не я.  
> **Голос Даниэля:** — Томас, пожалуйста.  
> Слышны три удара.  
> **Голос Даниэля:** — Я уже внутри.  
> **Если игрок пытается открыть дверь**  
> Дверная ручка медленно поворачивается сама.  
> Дверь открывается на несколько сантиметров.  
> За ней темнота.  
> Изнутри:  
> **Неизвестный голос:** — Не сейчас.  
> Дверь закрывается.  
> **Документ возле двери**  
> **713**  
> **OCCUPIED**  
> ПОЖАЛУЙСТА, НЕ БЕСПОКОЙТЕ ГОСТЯ.  

**Build notes.** Between 318 and 319, where the plan shows only wall. The door can't be opened now. **After the player leaves floor 3, it is gone:** wallpaper, and a paler rectangle. The three knocks again.

---

## E4. Глава 3. Обслуживание

> **ГЛАВА 3 — ОБСЛУЖИВАНИЕ**  

### Scene 3.1

> **СЦЕНА 3.1 — ВОЗВРАЩЕНИЕ В ТЕХНИЧЕСКИЙ СЕКТОР**  
> Игрок возвращается к техническому сектору. На этот раз коридор освещён.  
> **Эллиот по рации:** — Наконец-то! Даниэль, ты меня слышишь?  
> **Даниэль:** — Слышу.  
> **Эллиот:** — Я восстановил часть камер. Но у нас проблема.  
> **Даниэль:** — Какая?  
> **Эллиот:** — Некоторые камеры показывают помещения, которых нет на схеме.  
> **Даниэль:** — Какие именно?  
> **Эллиот:** — Я пока не уверен. Но одна из камер показывает коридор с твоим именем на двери.  
> **Даниэль:** — Что?  
> **Эллиот:** — Не знаю. Может, сбой.  
> На экране монитора появляется изображение Даниэля со спины.  
> **Эллиот:** — Подожди.  
> **Даниэль:** — Что?  
> **Эллиот:** — Ты сейчас стоишь перед камерой?  
> **Даниэль:** — Нет.  
> На изображении фигура медленно поворачивает голову к камере.  
> **Эллиот:** — Тогда кто это?  
> Изображение пропадает.  

**Build notes.** The monitor room on floor 9 shows the same pictures Elliot has upstairs. The door with Daniel's name is on Floor Zero.

### Scene 3.2

> **СЦЕНА 3.2 — ВЕНТИЛЯЦИЯ B-12**  
> Условие: игрок находит закрытый технический коридор.  
> На двери надпись:  
> **B-12**  
> **AUTHORIZED PERSONNEL ONLY**  
> **DO NOT ENTER**  
> **Даниэль:** — Нашёл B-12.  
> **Томас:** — Не входи.  
> **Даниэль:** — Почему?  
> **Томас:** — Там старые коммуникации. Ничего полезного.  
> **Даниэль:** — Тогда почему дверь закрыта?  
> **Томас:** — Потому что я сказал тебе не входить.  
> Пауза.  
> **Сара:** — Томас, ты ведёшь себя странно.  
> **Томас:** — Я просто хочу, чтобы вы закончили работу.  
> **После восстановления питания**  
> Если игрок активирует распределительный щит, дверь B-12 разблокируется.  
> Из вентиляции доносится смех.  
> **Эллиот по рации:** — Вы это слышали?  
> **Даниэль:** — Да.  
> **Эллиот:** — Это кто-то смеётся?  
> **Сара:** — Нет.  
> **Эллиот:** — Тогда что?  
> **Сара:** — Он пытается понять, как звучит смех.  
> Из вентиляции повторяется смех. На этот раз он звучит почти по-человечески.  

**Build notes.** The main panel has one switch for two things: the lift to floors 5, 6 and 8, and B-12. The player can't have one without the other, and the warning from 1.2 hangs right beside it. Give them a moment to hesitate, and no comment. The laugh is played twice: wrong rhythm the first time, almost right the second.

### Scene 3.3

> **СЦЕНА 3.3 — СЛУШАТЕЛЬ**  
> Место: узкий коридор B-12.  
> Игрок слышит тихое дыхание. Коридор заполнен трубами и оборудованием.  
> **Даниэль:** — Сара, ты слышишь?  
> **Сара:** — Да.  
> **Даниэль:** — Что это?  
> **Сара:** — Не знаю. Но не шуми.  
> Из темноты слышится второе дыхание.  
> **Даниэль:** — Оно повторяет меня.  
> **Сара:** — Оно слушает.  
> Игрок может двигаться медленно, избегая шума.  
> **Если игрок издаёт громкий звук**  
> Существо резко поворачивает голову в сторону звука.  
> **Слушатель:** — Где…  
> Пауза.  
> **Слушатель:** — Ты…  
> Оно начинает двигаться по коридору.  
> **Сара:** — Даниэль, назад. Медленно.  
> **Если игрок прячется**  
> Существо проходит рядом.  
> **Слушатель, шёпотом:** — Дыши…  
> Пауза.  
> **Слушатель:** — Я слышу…  
> Оно останавливается.  
> **Слушатель:** — Ты здесь.  
> Через несколько секунд уходит.  
> **После встречи**  
> **Даниэль:** — Что это было?  
> **Сара:** — Не знаю.  
> **Даниэль:** — Оно говорило.  
> **Сара:** — Да.  
> **Даниэль:** — Оно умеет говорить?  
> **Сара:** — Нет. Оно умеет слушать.  

**Build notes.** Sara speaks by radio, and the radio is noise too: her lines make the ears turn. The corridor is 22 m long with two niches and a dropped spanner on the floor. Kicking it is the first full script's version of this scene and still happens if the player walks into it.

### Scene 3.4

> **СЦЕНА 3.4 — АРХИВ ИССЛЕДОВАНИЙ**  
> Игрок обнаруживает старый архив. Внутри документы, медицинские записи, фотографии и кассеты.  
> **Документ 1**  
> **PROJECT: BELL**  
> **INTERNAL RESEARCH**  
> Первоначально объект был обнаружен в естественной подземной полости.  
> Он демонстрирует необычную реакцию на человеческие звуки.  
> Попытки установить контакт не дали однозначных результатов.  
> Объект способен воспроизводить речь, интонации и дыхание.  
> **Документ 2**  
> **OBSERVATION 17**  
> Объект повторил голос сотрудника, находившегося в другом помещении.  
> При этом сотрудник утверждает, что никогда не произносил соответствующую фразу.  
> Возможно, объект слышит разговоры через стены.  
> **Документ 3**  
> **OBSERVATION 29**  
> Объект начал воспроизводить голоса людей, которые больше не находятся в комплексе.  
> Мы не понимаем, откуда он получает эти записи.  
> **Аудиозапись исследователя**  
> **Исследователь:** — Мы думали, что он копирует голоса.  
> Пауза.  
> **Исследователь:** — Но это не копирование.  
> Слышится стук.  
> **Исследователь:** — Он запоминает людей.  
> **Голос из коридора:** — Доктор?  
> **Исследователь:** — Кто там?  
> **Голос:** — Это я.  
> **Исследователь:** — Кто?  
> **Голос:** — Вы знаете.  
> **Исследователь:** — Нет. Нет, ты не он.  
> Дверная ручка начинает двигаться.  
> **Голос:** — Вы же меня помните.  
> Запись заканчивается.  

**Document 4** (from the first full script, scene 12):

> Внутренний отчёт.  
> Объект впервые обнаружен в естественной полости под скалой.  
> Первоначально предполагалось, что это неизвестный вид животного.  
> Однако объект демонстрирует способность воспроизводить человеческую речь.  
> Он не просто повторяет звуки. Он изучает их.  

### Scene 3.5

> **СЦЕНА 3.5 — КАМЕРА 04B**  
> Игрок может просматривать записи с камер.  
> **Эллиот:** — Я нашёл кое-что интересное.  
> **Даниэль:** — Что?  
> **Эллиот:** — Камера 04B. Посмотри на неё.  
> На экране пустой коридор.  
> **Эллиот:** — Здесь кто-то стоит. Но только когда я переключаюсь на другую камеру.  
> **Даниэль:** — Что ты имеешь в виду?  
> **Эллиот:** — Когда я смотрю прямо на неё, коридор пустой. Когда переключаюсь обратно — там кто-то есть.  
> **Даниэль:** — Покажи.  
> Эллиот переключает камеру.  
> В конце коридора стоит Постоялец.  
> **Эллиот:** — Вот.  
> Камера переключается.  
> **Эллиот:** — Видел?  
> **Даниэль:** — Да.  
> **Эллиот:** — Даниэль…  
> **Даниэль:** — Что?  
> **Эллиот:** — Он теперь стоит в моей комнате.  
> Связь обрывается.  

### Scene 3.6

> **СЦЕНА 3.6 — ИСЧЕЗНОВЕНИЕ ЭЛЛИОТА**  
> Условие: игрок возвращается к ресепшену.  
> На стойке никого нет. Рация Эллиота лежит на полу.  
> **Даниэль:** — Эллиот?  
> Тишина.  
> **Даниэль:** — Эллиот, ответь.  
> Из рации слышится дыхание.  
> **Голос Эллиота:** — Я здесь.  
> **Даниэль:** — Где ты?  
> **Голос Эллиота:** — На ресепшене.  
> **Даниэль:** — Я тоже здесь. Где именно?  
> **Голос Эллиота:** — За тобой.  
> Игрок оборачивается. Никого.  
> **Голос Эллиота:** — Не оборачивайся.  
> Пауза.  
> **Голос Эллиота:** — Я не хочу, чтобы ты меня видел.  
> Слышится короткий металлический удар.  
> **Если игрок осматривает стойку**  
> На столе лежит записка, написанная Эллиотом:  
> Я слышал свой голос из лифта.  
> Я не хочу туда идти.  
> Если я начну говорить странные вещи — не верьте мне.  
> Я не всегда буду собой.  
> **Поздняя радиопередача**  
> Через несколько минут:  
> **Эллиот:** — Даниэль…  
> **Даниэль:** — Эллиот?  
> **Эллиот:** — Я нашёл выход.  
> **Даниэль:** — Где?  
> **Эллиот:** — Внизу.  
> **Даниэль:** — На каком этаже?  
> Пауза.  
> **Эллиот:** — На том, которого нет.  
> Связь заканчивается.  

**Build notes.** From here on **every "Elliot" on the radio is an imitation** (4.1, 6.7), and so is the late call at the end of this scene. Nothing marks it. The note on the desk is the only warning.

---

## E5. Глава 4. Бассейн

> **ГЛАВА 4 — БАССЕЙН**  

> Нужно восстановить насосы, найти оборудование и пройти через несколько затопленных помещений.  

> Игрок слышит шаги.  
> Однако не может определить, где они находятся.  
> Иногда под водой видны человеческие силуэты.  
> Иногда рядом с игроком появляется вторая пара ног.  

(First concept. The steps, the silhouettes and the second pair of legs are events in the pool hall and baths, once each. "Вторая пара ног" is seen only in the reflection.)

### Scene 4.1

> **СЦЕНА 4.1 — СПУСК**  
> Даниэль и Сара входят в затопленный сектор.  
> **Сара:** — Здесь холоднее.  
> **Даниэль:** — Вода может охлаждать помещение.  
> **Сара:** — Она слишком чистая.  
> **Даниэль:** — Что?  
> **Сара:** — Посмотри. Десять лет без обслуживания, а вода прозрачная.  
> Из динамиков звучит старая музыка.  
> **Эллиот по рации:** — Вы сейчас в бассейне?  
> **Даниэль:** — Да.  
> **Эллиот:** — Странно.  
> **Даниэль:** — Что?  
> **Эллиот:** — На камере видно только тебя.  
> **Даниэль:** — А Сара?  
> Пауза.  
> **Эллиот:** — Какая Сара?  
> Связь обрывается.  
> **Сара:** — Что он сказал?  
> **Даниэль:** — Ничего.  
> **Сара:** — Даниэль.  
> **Даниэль:** — Потом.  

**Build notes.** Sara has come down to help. The water stands knee high in half of the hall. The reflection shows Daniel and Sara, both. «Какая Сара?»: see A4.2.

### Scene 4.2

> **СЦЕНА 4.2 — ОТРАЖЕНИЕ**  
> Игрок проходит вдоль бассейна.  
> В воде отражается помещение, но некоторые детали не совпадают с реальностью.  
> **Первое событие**  
> В отражении на противоположном краю бассейна стоит женщина.  
> Игрок смотрит в реальное помещение — никого.  
> **Даниэль:** — Сара…  
> **Сара:** — Что?  
> **Даниэль:** — Посмотри на воду.  
> Сара смотрит.  
> **Сара:** — Не двигайся.  
> В отражении женщина приближается.  
> **Даниэль:** — Она идёт к нам.  
> **Сара:** — Нет. Она уже здесь.  
> Игрок оборачивается. Позади никого.  

### Scene 4.3

> **СЦЕНА 4.3 — МАТЬ**  
> В глубине бассейна стоит высокая женщина с мокрыми волосами.  
> **Даниэль:** — Кто вы?  
> Женщина не отвечает.  
> **Мать:** — Ты видел моего ребёнка?  
> **Даниэль:** — Нет.  
> **Мать:** — Он потерялся.  
> **Даниэль:** — Здесь никого нет.  
> **Мать:** — Он боится воды.  
> **Даниэль:** — Тогда зачем он здесь?  
> Женщина медленно поворачивает голову.  
> **Мать:** — Потому что я здесь.  
> Пауза.  
> **Мать:** — Ты поможешь мне найти его?  
> **Даниэль:** — Я не знаю, где он.  
> **Мать:** — Он всегда рядом.  
> Женщина исчезает под водой.  
> **После исчезновения**  
> Из воды слышится детский плач.  
> **Сара:** — Даниэль, нам нужно уходить.  
> **Даниэль:** — Подожди.  
> **Сара:** — Нет. Сейчас же.  

**Before she speaks**, and whenever she is in the hall, she hums (first full script, scene 14):

> **Женщина тихо напевает:** — Спи, малыш… спи…  

**In the reflection, at «Здесь никого нет»** (same scene):

> В отражении воды за спиной Даниэля стоит другое существо.  

**Build notes.** That other being is the Guest, on the ceiling, seen only in the water. It doesn't come down in this part of the hotel.

### Scene 4.4

> **СЦЕНА 4.4 — ДЕТСКАЯ КОМНАТА**  
> Игрок находит небольшую комнату рядом с бассейном.  
> Внутри:  
>
> * старая детская кроватка;
> * рисунки;
> * игрушечный кораблик;
> * мокрая одежда;
> * фотографии.
>
> **Рисунок**  
> На листе нарисована женщина и высокая фигура.  
> Подпись:  
> МАМА И ДРУГ.  
> **Запись на кассете**  
> **Женский голос:** — Он снова видел её.  
> **Мужской голос:** — Кого?  
> **Женский голос:** — Женщину в воде.  
> **Мужской голос:** — Здесь нет женщин.  
> **Женский голос:** — Тогда почему ребёнок с ней разговаривает?  
> Слышится детский голос.  
> **Ребёнок:** — Мама говорит, что он не настоящий.  
> **Мужской голос:** — Кто?  
> **Ребёнок:** — Мальчик под водой.  
> Запись заканчивается.  

### Scene 4.4a. Observation room

A small room with a window onto the pool, next to the pump station. From the first full script, complete.

> **Сцена 15. Комната наблюдения**  
> На стене висит фотография старого бассейна. На обороте написано:  
> Не позволяйте ей петь после выключения света.  
> Если она спросит о ребёнке — не отвечайте.  
> Даниэль включает аудиозапись.  
> **Сотрудник:** — Она появляется только в воде. Мы пытались осушить бассейн, но вода возвращается.  
> **Другой голос:** — А ребёнок?  
> **Сотрудник:** — Какой ребёнок?  
> **Другой голос:** — Тот, которого она ищет.  
> **Сотрудник:** — Там никогда не было ребёнка.  
> Слышится женское напевание.  
> **Сотрудник:** — Господи… она опять здесь.  

**Build notes.** On the note's rule about the light: if the player switches the hall lights off after reading this, the singing starts.

### Scene 4.5

**Prelude when Daniel comes back to the pool alone** (from the first full script, scene 13). Sara has gone to look for towels and a dry radio.

> Игрок спускается в бассейн. Вода покрывает большую часть помещения. Из динамиков тихо играет старая музыка.  
> **Эллиот по рации:** — Ты сейчас в бассейне?  
> **Даниэль:** — Да.  
> **Эллиот:** — Странно. Я вижу тебя на камере.  
> **Даниэль:** — И?  
> **Эллиот:** — Ты не один.  
> **Даниэль:** — Где?  
> **Эллиот:** — Позади тебя.  
> Даниэль оборачивается. Никого нет.  
> **Эллиот:** — На камере она всё ещё там.  
> В воде появляется отражение высокой фигуры.  
> **Сара по рации:** — Даниэль, не смотри на воду.  
> **Даниэль:** — Почему?  
> **Сара:** — Потому что отражение показывает не то же самое, что находится перед тобой.  
> Слышится тихое женское напевание.  

**Then the scene:**

> **СЦЕНА 4.5 — ПОВТОРНАЯ ВСТРЕЧА**  
> Если игрок возвращается к бассейну после нахождения детской комнаты, Мать появляется снова.  
> **Мать:** — Ты нашёл его?  
> **Даниэль:** — Я нашёл комнату.  
> **Мать:** — Он там?  
> **Даниэль:** — Нет.  
> **Мать:** — Ты врёшь.  
> Пауза.  
> **Мать:** — Ты тоже его забрал.  
> **Даниэль:** — Я никого не забирал.  
> **Мать:** — Все так говорят.  
> Вода начинает двигаться.  
> **Мать:** — Останься.  
> Она медленно исчезает.  
> **Альтернативная сцена**  
> Если игрок не подходит к воде:  
> **Мать:** — Ты не хочешь помочь?  
> Пауза.  
> **Мать:** — Тогда он найдёт тебя сам.  

**Build notes.** "Elliot" is an imitation and tells the truth here. Sara's sentence about the reflection is the rule for this floor. After this scene the player goes up past the front desk and finds the extra key (C8, SAFE-1).

---

## E6. Floor 7: room 713

From the first concept, where the owner called it the scariest episode of the game.

> **8. Самый страшный эпизод игры**  
> Я хочу отдельно расписать одну сцену. Это должен быть момент, который игрок запомнит надолго.  
> Место: 7-й этаж. Номер 713.  
> Даниэль находится один.  
> У него почти разрядился фонарь.  
> Он слышит голос своей напарницы Сары.  
> Она зовёт его из номера.  
> «Даниэль, пожалуйста, зайди».  
> Игрок открывает дверь.  
> В комнате темно.  
> Сара стоит у окна.  
> Она выглядит совершенно нормально.  
> Говорит, что нашла выход.  
> Просит подойти.  
> Игрок приближается.  
> Она спрашивает:  
> «Ты ведь слышал, как оно разговаривает моим голосом?»  
> Даниэль отвечает.  
> Она медленно поворачивается.  
> «А ты знаешь, как оно разговаривает моим голосом, когда я не здесь?»  
> В этот момент за дверью раздаётся голос Сары:  
> «ДАНИЭЛЬ! НЕ ОТКРЫВАЙ!»  
> Игрок смотрит на женщину перед собой.  
> Она улыбается.  
> Затем произносит:  
> «Как думаешь, кто из нас настоящий?»  
> Свет моргает.  
> На долю секунды игрок видит, что Сара стоит не на полу.  
> Она прикреплена к потолку.  
> Её ноги согнуты в обратную сторону.  
> Руки длинные, почти касаются пола.  
> А лицо находится прямо над головой Даниэля.  
> Свет возвращается.  
> Комната пустая.  
> Но дверь за спиной медленно закрывается.  
> Снаружи слышится голос:  
> «Даниэль, пожалуйста…»  
> Затем:  
> «Оно уже научилось открывать двери».  
> И ручка начинает медленно поворачиваться.  

**Where it stands in the story** `[PROPOSAL Q3, Q4]`: after Chapter 4. While the player is at reception, Sara says on the radio that she has found the linen hatch to floor 7 open and will look inside for a minute. `[ДОБАВЛЕНО]` After that she doesn't answer. At the end of the scene the real one is gone.

**Build notes.** The player keeps control nearly all the time. No danger can touch them in this scene.

1. **Corridor.** Untouched since the seventies. Every door shut, every lamp on. The flashlight is weak: no batteries on this floor, and the light arrives with about 8%.
2. **713** is the last door. Same typeface, no dust. The line comes from inside. It isn't locked.
3. **The room.** Dark, a bed, a false window with a moonlit sea. Sara stands with her back to it. She looks completely normal: **same model, same voice settings, nothing wrong with her.**
4. **Her offer.** «Я нашла выход. Он здесь, за окном. Подойди, посмотри». `[ДОБАВЛЕНО]`, because the text describes it without giving the words.
5. **The first question.** Daniel answers: «Слышал. Несколько раз». `[ДОБАВЛЕНО]`
6. **The shout from outside** is at full strength, with real fear.
7. **The blink:** 0.2 s. One prepared frame, lit from below. She is on the ceiling, knees reversed, arms almost to the floor, the face straight above the camera. The view tilts up 20° by itself for that moment only.
8. **Empty room.** The door closes slowly. 6 s of nothing.
9. **The voice outside, then the handle.** It takes 5 s to turn. The door opens by a hand's width. **Nobody is there.** The corridor is empty, and all the lamps are out.

After this the map shows 714 (MAP-2, MAP-3). Suite 701 holds the key to the manager's office. **From now on it can open doors.**

Real Sara's notebook lies in the corridor, open at a page with Daniel's name (N3 in E12).

---

## E7. Глава 5. Служебные помещения

> **ГЛАВА 5 — СЛУЖЕБНЫЕ ПОМЕЩЕНИЯ**  

### Scene 5.1

> **СЦЕНА 5.1 — КАБИНЕТ УПРАВЛЯЮЩЕГО**  
> Игрок обнаруживает закрытый кабинет. Для входа нужен ключ.  
> Внутри:  
>
> * личные документы;
> * фотографии строительства;
> * карта естественных пещер;
> * дневник управляющего;
> * старый магнитофон.
>
> **Дневник**  
> 3 июня 1971 года.  
> Мы завершили строительство новых номеров.  
> Гости довольны. Персонал жалуется на странные звуки в стенах.  
> 18 августа 1973 года.  
> Оно научилось говорить.  
> Сначала это были отдельные слова.  
> Затем целые предложения.  
> 4 февраля 1975 года.  
> Мы больше не можем объяснить его поведение.  
> Оно знает имена сотрудников.  
> Оно знает, кто находится в здании.  
> Оно знает, когда человек один.  
> 12 сентября 1980 года.  
> Оно просит новые комнаты.  
> Я не понимаю, зачем ему комнаты.  
> Оно не живёт в них.  
> Оно просто хочет, чтобы они существовали.  
> 6 ноября 1987 года.  
> Я больше не уверен, что именно мы построили вокруг него отель.  
> 14 октября 1994 года.  
> Оно знает моё имя.  
> Сегодня оно впервые обратилось ко мне голосом моей жены.  
> Моя жена умерла двенадцать лет назад.  

**One more page, found in the recorder's case** (from the first full script, scene 16):

> Оно больше не нуждается в пище, как мы предполагали.  

> В конце страницы написано:  
> Если вы читаете это, не пытайтесь найти выход.  
> Выход — это то, что оно вам показывает.  

**Build notes.** The first line is a torn strip from the same date, 4 February 1975. The last two sentences are in shaking handwriting at the bottom of a page.

### Scene 5.2

> **СЦЕНА 5.2 — ТОМАС РАСКРЫВАЕТ ПРАВДУ**  
> Даниэль связывается с Томасом.  
> **Даниэль:** — Томас, я нашёл документы управляющего.  
> **Томас:** — Хорошо. Забери их и возвращайся.  
> **Даниэль:** — Здесь написано, что отель построили вокруг существа.  
> **Томас:** — Даниэль…  
> **Даниэль:** — Что?  
> **Томас:** — Ты должен перестать искать ответы.  
> **Даниэль:** — Почему?  
> Пауза.  
> **Томас:** — Потому что я уже был здесь.  
> **Даниэль:** — Когда?  
> **Томас:** — В девяносто четвёртом.  
> **Даниэль:** — Ты говорил, что никогда не был в Беллмонте.  
> **Томас:** — Я знаю.  
> **Даниэль:** — Что произошло?  
> **Томас:** — Мы были частью другой группы.  
> **Даниэль:** — Кто ещё?  
> **Томас:** — Я, ещё четверо человек и один исследователь.  
> **Даниэль:** — И?  
> **Томас:** — Мы нашли его.  
> **Даниэль:** — Что вы сделали?  
> **Томас:** — Мы открыли дверь.  
> **Даниэль:** — Какую дверь?  
> **Томас:** — B-12.  
> Пауза.  
> **Томас:** — Я оставил одного человека там.  
> **Даниэль:** — Ты его бросил?  
> **Томас:** — Я закрыл дверь.  
> **Даниэль:** — Зачем?  
> **Томас:** — Потому что он уже не был человеком.  
> Связь обрывается.  

**Build notes.** Daniel sits or stands where he likes. The photographs of the cave hang on the wall behind the desk. This is the real Thomas.

### Scene 5.3

> **СЦЕНА 5.3 — ЗАПИСЬ 1994 ГОДА**  
> Игрок включает кассету.  
> **Томас, запись:** — Это Томас Рид. Четырнадцатое октября 1994 года.  
> Слышно тяжёлое дыхание.  
> **Томас:** — Мы потеряли связь с двумя сотрудниками.  
> **Неизвестный голос:** — Томас…  
> **Томас:** — Не отвечать. Не разговаривать с ним.  
> **Голос:** — Томас, я здесь.  
> **Томас:** — Это не он.  
> **Голос:** — Ты обещал вернуться.  
> Долгая пауза.  
> **Томас:** — Я знаю.  
> **Голос:** — Почему ты закрыл дверь?  
> Запись заканчивается.  

### Scene 5.3a. The room of standing people

From the first concept, end of its chapter III.

> В конце главы он находит комнату, в которой десятки людей стоят лицом к стене.  
> Все неподвижны.  
> Все одеты в гостиничную форму.  
> Когда Даниэль проходит мимо, один из них шепчет:  
> «Не буди остальных».  

**Build notes.** The old staff changing hall. About thirty figures in burgundy uniforms facing the wall, 80 cm of space to walk through. Their breathing is exactly together. The one who whispers is the seventh. If the player makes a noise, they all breathe in at once and hold it for 10 s. Nothing more. Never an attack. In the back row one uniform is empty, with a name tag: MORROW.

### Scene 5.4

> **СЦЕНА 5.4 — ДЕЖУРНЫЙ**  
> Игрок входит в длинный служебный коридор. В конце стоит человек в униформе.  
> Он неподвижен.  
> **Даниэль:** — Эй?  
> Человек не отвечает.  
> **Даниэль:** — Вы работаете здесь?  
> **Дежурный:** — Конечно.  
> **Даниэль:** — Мне нужен выход.  
> **Дежурный:** — Выход находится в конце коридора.  
> **Даниэль:** — Спасибо.  
> Игрок проходит мимо. Дежурный остаётся неподвижен.  
> Если игрок оборачивается, Дежурный уже стоит ближе.  
> **Дежурный:** — Вы забыли ключ.  
> **Даниэль:** — Какой ключ?  
> **Дежурный:** — От вашего номера.  
> Он протягивает ключ с номером 713.  
> **Даниэль:** — Мне он не нужен.  
> **Дежурный:** — Все гости говорят так.  
> Дежурный исчезает из коридора.  

**Build notes.** If the player says yes by taking the key, he has it. If not, he finds it in his tool bag later. It fits nothing until 6.5.

### Scene 5.5

> **СЦЕНА 5.5 — ВТОРАЯ ВСТРЕЧА С ПОСТОЯЛЬЦЕМ**  
> Игрок обнаруживает комнату с несколькими старыми фотографиями.  
> На фотографиях одна и та же фигура появляется в разных местах.  
> **Даниэль:** — Он был здесь всё это время…  
> Сзади слышится голос Томаса.  
> **Голос Томаса:** — Даниэль.  
> **Даниэль:** — Томас?  
> **Голос Томаса:** — Не оборачивайся.  
> Пауза.  
> **Голос Томаса:** — Он стоит за тобой.  
> Игрок медленно смотрит в отражение стеклянного шкафа.  
> В отражении Постоялец висит на потолке непосредственно над Даниэлем.  
> **Голос Томаса:** — Не двигайся.  
> Постоялец медленно опускает голову.  
> **Постоялец голосом Томаса:** — Ты ведь мне доверяешь?  
> Реальный голос Томаса по рации:  
> **Томас:** — Даниэль? Ответь.  
> Постоялец исчезает.  

**Build notes.** The photographs from the opening montage hang here too, larger, and now with the figure in each. The cabinet is a mirror (F1.6). It hangs within arm's reach. If the player looks up instead of at the glass, it is there as well.

---

## E8. Глава 6. Нулевой этаж

> **ГЛАВА 6 — НУЛЕВОЙ ЭТАЖ**  

### Scene 6.0. The cavity

Floor 11. From the first concept's final scene.

> Даниэль добирается до самого нижнего помещения.  
> Огромная полость.  
> В центре находится старый гостиничный лифт.  
> На стенах — сотни человеческих вещей.  
> Обувь.  
> Одежда.  
> Чемоданы.  
> Фотографии.  
> И десятки человеческих голосов, одновременно шепчущих из темноты.  
> Даниэль понимает, что здесь находятся все исчезнувшие гости.  

**Build notes.** The tunnel from floor 10 comes out on a ledge. More than 30 m of darkness, one lamp on the old lift tower. The things on the walls are sorted by kind. 24 to 30 whispering voices, each clear when the player stands close: use the lines of the unknown person from D8. On the wall near the lift hangs a grey rain jacket that belongs to Sara. It is the only thing there that is still wet. Two minutes later she walks up behind him.

### Scene 6.1

> **СЦЕНА 6.1 — ПОСЛЕДНЯЯ СВЯЗЬ**  
> Игрок возвращается к лифтам.  
> **Сара:** — Нам нужно уходить.  
> **Даниэль:** — Согласен.  
> **Сара:** — Я нашла кое-что в документах.  
> **Даниэль:** — Что?  
> **Сара:** — Здесь есть записи о дополнительном этаже.  
> **Даниэль:** — Нулевом?  
> **Сара:** — Да.  
> **Даниэль:** — Он существует?  
> **Сара:** — В старых документах он обозначен как жилой сектор.  
> **Даниэль:** — Почему его нет на карте?  
> **Сара:** — Потому что его никогда не строили.  
> Пауза.  
> **Сара:** — Но номера там есть.  

**Build notes.** "Возвращается к лифтам" is the old lift tower. Sara is **not real** from here on `[PROPOSAL Q4]`. She is wearing a jacket. So is the wall.

### Scene 6.2

> **СЦЕНА 6.2 — НЕСУЩЕСТВУЮЩИЙ ЛИФТ**  
> Даниэль обнаруживает служебный лифт.  
> На панели нет кнопки нулевого этажа.  
> После восстановления питания появляется новая кнопка.  
> **Даниэль:** — Сара, смотри.  
> **Сара:** — Этого не было.  
> **Даниэль:** — Ноль.  
> Даниэль нажимает кнопку.  
> **Голос лифта:** — Ваш номер уже подготовлен.  
> Двери закрываются.  
> **Сара:** — Даниэль, подожди.  
> **Даниэль:** — Что?  
> **Сара:** — Я не думаю, что нам стоит туда идти.  
> **Даниэль:** — Мы уже слишком далеко зашли.  
> **Сара:** — Именно поэтому.  
> Лифт начинает движение.  

**The panel speaks first** (from the first full script, scene 18), before the button is pressed:

> **Голос лифта:** — Пожалуйста, выберите этаж.  

**Build notes.** Repair the lift with a cable and a fuse, using the emergency system from the first concept. The other buttons of the panel are 1 and 3. The zero appears as if it had always been there, worn from use.

### Scene 6.3

> **СЦЕНА 6.3 — КОРИДОР НУЛЕВОГО ЭТАЖА**  
> Двери открываются.  
> За ними длинный коридор с сотнями дверей.  
> На каждой двери номер.  
> На стенах нет указателей.  
> Слышится тихая музыка из динамиков.  
> **Голос отеля:** — Добро пожаловать на нулевой этаж.  
> **Даниэль:** — Сара?  
> Сара стоит неподвижно.  
> **Сара:** — Я здесь.  
> **Даниэль:** — Ты в порядке?  
> **Сара:** — Да.  
> **Даниэль:** — Ты выглядишь странно.  
> **Сара:** — Я просто устала.  
> Она смотрит на двери.  
> **Сара:** — Нам нужно найти семьсот тринадцатый.  

> **Глава V. Нулевой этаж**  
> Даниэль обнаруживает этаж, которого нет на планах.  
> Он находится под всеми остальными уровнями.  
> Здесь не работает электричество.  
> Нет вентиляции.  
> Нет воды.  
> Но есть номера.  
> Сотни номеров.  
> И в каждом находится человек.  
> Все спят.  

**A call on the radio**, when the player is out of Sara's sight for a moment (from the first full script, scene 18):

> **Даниэль по рации:** — Эллиот? Ты слышишь?  
> **Голос Эллиота:** — Да. Где ты?  
> **Даниэль:** — На нулевом этаже.  
> **Эллиот:** — Даниэль… такого этажа нет.  
> **Даниэль:** — Я стою на нём.  
> **Эллиот:** — Нет. Ты стоишь в лифте. Я смотрю на камеры.  
> Двери лифта медленно закрываются сами.  

**Build notes.** The corridor is made of modules that are exchanged behind the player's back, so it never ends and never repeats an exact picture. No vents. **The multimeter reads zero everywhere, and still the speakers play.** Water, fans and electricity are absent, as in the first concept. Sara stays 3 m behind and never touches a door. "Elliot" on the radio is an imitation. The map already has a finished sheet for this floor (MAP-8).

### Scene 6.4

> **СЦЕНА 6.4 — СПЯЩИЕ ГОСТИ**  
> Игрок открывает несколько дверей.  
> Внутри люди спят.  
> Некоторые выглядят современно. Другие одеты в одежду семидесятых и восьмидесятых годов.  
> Один из них — сотрудник предыдущей экспедиции.  
> На прикроватной тумбочке лежит карточка:  
> **GUEST: ELLIOT GRAY**  
> **ROOM: 418**  
> **STATUS: RESTING**  
> **Даниэль:** — Эллиот…  
> Человек на кровати медленно открывает глаза.  
> **Эллиот:** — Ты пришёл.  
> **Даниэль:** — Что произошло?  
> **Эллиот:** — Я заселился.  
> **Даниэль:** — Нам нужно уходить.  
> **Эллиот:** — Нет. Мне здесь нравится.  
> **Даниэль:** — Эллиот, вставай.  
> **Эллиот:** — Ты не понимаешь.  
> Он улыбается.  
> **Эллиот:** — Здесь никогда не нужно уходить.  
> Его глаза закрываются.  
> Он снова неподвижен.  
> **Если игрок пытается разбудить Эллиота**  
> На секунду он открывает глаза.  
> **Эллиот:** — Не позволяй ему взять твой голос.  
> Затем снова засыпает.  

> В некоторых номерах находятся сотрудники отеля.  
> В других — люди, которых Даниэль знает.  

**Build notes.** 12 room variants, each with a sleeper and one personal thing. The people Daniel knows are faces from the photographs: the staff picture from 1.5, a woman from the brochure. All breathe in the same rhythm. In one room lies the real Sara. She can't be woken, and she isn't marked in any way: only a player who opens that door finds her. `[PROPOSAL Q4]`

### Scene 6.5

> **СЦЕНА 6.5 — КОМНАТА ДАНИЭЛЯ**  
> Игрок находит дверь с табличкой:  
> **DANIEL MORROW**  
> **ROOM 713**  
> Дверь открывается.  
> Внутри точная копия комнаты Даниэля из его дома.  
> На столе лежит фотография его команды.  
> **Даниэль:** — Что за…  
> На фотографии изображены четыре человека.  
> Но вместо Сары на ней другой человек.  
> Даниэль переворачивает фотографию.  
> **14 OCTOBER 1994**  
> Из соседней комнаты слышится голос.  
> **Двойник Даниэля:** — Ты долго.  
> **Даниэль:** — Кто здесь?  
> **Двойник:** — Ты знаешь.  
> Двойник сидит на кровати. Он выглядит точно как Даниэль.  
> **Даниэль:** — Кто ты?  
> **Двойник:** — Ты.  
> **Даниэль:** — Нет.  
> **Двойник:** — Ты всегда так говоришь.  
> **Даниэль:** — Что происходит?  
> **Двойник:** — Ты пришёл сюда раньше.  
> **Даниэль:** — Я никогда здесь не был.  
> **Двойник:** — Конечно.  
> Пауза.  
> **Двойник:** — Ты просто забыл, как остался.  

**When the player looks into the room once more after the talk** (first concept): the double lies in the bed, eyes open.

> Он находит комнату с собственным именем.  
> Внутри стоит кровать.  
> На ней лежит человек.  
> Даниэль подходит.  
> Человек открывает глаза.  
> Это он сам.  
> И произносит:  
> «Ты не должен был выходить».  

**Build notes.** The room is furnished with things the player has met in the game: the photograph, his coffee cup, the key 713. The double has no fear at all. Nobody in the game ever says which of the two is the real one.

### Scene 6.6

> **СЦЕНА 6.6 — ПРАВДА О САРЕ**  
> Даниэль выходит из комнаты. Сара стоит в коридоре.  
> **Даниэль:** — Сара!  
> **Сара:** — Нам нужно идти.  
> **Даниэль:** — Подожди. Я видел комнату. Там была фотография.  
> **Сара:** — Даниэль, пожалуйста.  
> **Даниэль:** — На ней не было тебя.  
> Сара молчит.  
> **Даниэль:** — Кто ты?  
> **Сара:** — Я Сара.  
> **Даниэль:** — Тогда почему на фотографии 1994 года вместо тебя другой человек?  
> Пауза.  
> **Сара:** — Потому что ты меня не помнишь.  
> **Даниэль:** — Что?  
> **Сара:** — Ты забыл.  
> **Даниэль:** — Что я забыл?  
> **Сара:** — Ты был здесь.  
> Даниэль отступает.  
> **Сара:** — Мы были здесь вместе.  
> **Даниэль:** — Нет.  
> **Сара:** — Ты обещал, что вернёшься.  
> **Даниэль:** — Я никогда не был здесь!  
> Сара медленно улыбается.  
> **Сара:** — Я знаю.  
> В отражении металлической стены Сара уже висит на потолке.  

**Build notes.** The wall is brushed steel beside the lift. Hold on the reflection for one full second before the light goes.

### Scene 6.7

> **СЦЕНА 6.7 — ПОСЛЕДНЯЯ ПОГОНЯ**  
> Свет гаснет.  
> Слышны три удара.  
> КЛАК.  
> КЛАК.  
> КЛАК.  
> Существо спускается с потолка.  
> **Сара голосом Сары:** — Даниэль, помоги мне!  
> **Даниэль:** — Сара!  
> **Сара голосом Постояльца:** — Не уходи.  
> Игрок должен добраться до лифта. Это единственная большая погоня в финальной части игры.  
> **Во время погони**  
> **Голос Томаса по рации:** — Даниэль! Лифт! Иди к лифту!  
> **Даниэль:** — Томас, где ты?!  
> **Томас:** — Я не смог тебя спасти тогда. Но сейчас ещё могу.  
> **Постоялец голосом Эллиота:** — Даниэль, подожди!  
> **Постоялец голосом Сары:** — Ты обещал!  
> Игрок достигает лифта.  

**Build notes.** 60 to 80 s, 140 m. **It can't be failed.** If it catches up, it grabs his bag, his sleeve, says a line, lets go. One wound at most. The corridor helps: the right way is always the one with a lamp still burning. Doors open along the way as he passes, and in every one a sleeper is sitting up.

Thomas is real. Where he is speaking from: the switch room on floor 9, holding the lift's power by hand `[PROPOSAL]`.

---

## E9. Финал

> **ФИНАЛ**  

### Scene 7.1

> **СЦЕНА 7.1 — ПОСЛЕДНИЙ РАЗГОВОР С ТОМАСОМ**  
> Двери лифта закрываются. Даниэль тяжело дышит.  
> **Томас по рации:** — Даниэль?  
> **Даниэль:** — Я здесь.  
> **Томас:** — Ты видел его?  
> **Даниэль:** — Да.  
> **Томас:** — Тогда ты знаешь.  
> **Даниэль:** — Что ты сделал в девяносто четвёртом?  
> Пауза.  
> **Томас:** — Я оставил человека за дверью.  
> **Даниэль:** — Кто он был?  
> **Томас:** — Мой брат.  
> Тишина.  
> **Томас:** — Его звали Роберт.  
> **Даниэль:** — Он был там?  
> **Томас:** — Да.  
> **Даниэль:** — Ты закрыл его там?  
> **Томас:** — Он уже начал говорить чужими голосами. Я не мог позволить ему выйти.  
> **Даниэль:** — И ты просто ушёл?  
> **Томас:** — Я слышал его голос ещё несколько месяцев.  
> **Даниэль:** — Почему ты вернулся?  
> **Томас:** — Потому что думал, что смогу исправить это.  
> Пауза.  
> **Томас:** — Но оно никогда не забывает.  
> Связь обрывается.  

**Build notes.** The connection breaks when the lift passes floor 9. A fuse blows somewhere, and the emergency lamp comes on: Thomas has let go of the switch.

### Scene 7.1a. Third floor

From the first concept's finale `[PROPOSAL Q2]`. The lift stops once on the way up.

> Лифт начинает подниматься.  
> На третьем этаже останавливается.  
> Двери открываются.  
> В коридоре стоит Сара.  
> Живая.  
> Она улыбается.  
> «Даниэль! Ты выбрался!»  
> Он не выходит.  
> Сара подходит ближе.  
> «Что ты делаешь?»  
> Даниэль смотрит на неё.  
> Она начинает плакать.  
> «Пожалуйста, не оставляй меня здесь».  
> Двери начинают закрываться.  
> И тут Даниэль замечает её отражение в металлической стенке лифта.  
> В отражении Сара стоит не перед ним.  
> Она висит на потолке.  
> И её лицо находится прямо над его головой.  
> Он резко поднимает глаза.  
> Внутри лифта темно.  
> Двери закрываются.  
> И впервые за всю игру слышен настоящий голос Постояльца.  
> Не имитация.  
> Не голос Сары.  
> Не голос Даниэля.  
> Нечто совершенно чужое произносит:  
> «Благодарю за проживание».  

**Build notes.** The control stays with the player: nothing forces him to stay in, but the doors close before he could be out. The sound of the own voice: a slow, very low male reading, layered with КЛАК sounds, stone on stone and air through a wide pipe, all following the syllables. It must stay understandable. Nothing from it may be heard earlier. No picture of the creature: only the reflection.

«Внутри лифта темно» is the moment he looks up. He sees nothing. The line comes from very close.

### Scene 7.2

> **СЦЕНА 7.2 — ВОЗВРАЩЕНИЕ НА РЕСЕПШЕН**  
> Лифт открывается. Даниэль выходит в лобби.  
> Всё выглядит как в начале игры.  
> На стойке свежие цветы.  
> На стене часы показывают 22:43.  
> **Даниэль:** — Нет…  
> Он подходит к стойке.  
> На ней лежит книга регистрации.  
> **Запись**  
> **GUEST: DANIEL MORROW**  
> **ROOM: 713**  
> **ARRIVAL: 14 OCTOBER 1994**  
> **STATUS: OCCUPIED**  
> **Даниэль:** — Это невозможно.  
> Телефон звонит.  
> Даниэль поднимает трубку.  
> **Регистратор:** — Добрый вечер, мистер Морроу.  
> **Даниэль:** — Кто ты?  
> **Регистратор:** — Ваше пребывание подходит к концу.  
> **Даниэль:** — Я хочу выйти.  
> **Регистратор:** — Разумеется.  
> Пауза.  
> **Регистратор:** — Но вы ещё не оплатили проживание.  
> **Даниэль:** — Что вам нужно?  
> **Регистратор:** — Ничего особенного.  
> Вдалеке слышится звук лифта.  
> **Регистратор:** — Просто остаться.  
> Телефон отключается.  

**Build notes.** Same light, same flowers, same 22:43. The player can turn back pages before the phone rings (the phone waits 90 s). The register shows, in the same old ink:

> **14 OCTOBER 1994** `[ДОБАВЛЕНО]`  
> E. GRAY — ROOM 418 — RESTING  
> R. REID — B-12 — OCCUPIED  
> T. REID — CHECKED OUT  

And on the last page, today's: **T. REID — B-12 — OCCUPIED**, and under it **S. MILLER**, room number still wet. `[ДОБАВЛЕНО, PROPOSAL Q1]`

### Scene 7.3

> **СЦЕНА 7.3 — ПОСЛЕДНИЙ КАДР**  
> Даниэль медленно поворачивается.  
> В конце лобби стоит Постоялец.  
> Он не двигается.  
> Даниэль смотрит на него.  
> **Даниэль:** — Нет…  
> Постоялец медленно наклоняет голову.  
> КЛАК.  
> КЛАК.  
> КЛАК.  
> Затем из его рта слышится голос Даниэля.  
> **Постоялец:** — Следующий гость.  
> Экран темнеет.  
> **Последний экран**  
> **HOTEL BELLMONT**  
> THANK YOU FOR STAYING WITH US.  
> CHECK-OUT COMPLETE.  
> ROOM 713.  
> КОНЕЦ.  

**The very last sound** (first concept), on black after the last screen:

> Затем чёрный экран.  
> Слышны три удара.  
> Но теперь они доносятся не из-за двери.  
> Они доносятся изнутри лифта.  

**Build notes.** The Guest stands on the floor, upright, at the far end of the lobby. For the first time it isn't hiding. The three knocks are dry and metallic, from inside a lift, 3 s after the text is gone. Then the title menu, and on it, from now on, the key 713 is missing from the board.

---

## E10. Optional places between the scenes

All from the first concept or added for floors the scripts leave empty. None is needed to finish the game.

### E10.1 Room 206 (floor 2)

> Но однажды из номера 206 раздаётся голос одного из членов группы:  
> «Даниэль? Ты здесь?»  
> Игрок идёт проверить.  
> Открывает дверь.  
> Номер пуст.  
> Но голос повторяется.  
> Теперь он звучит из ванной.  
> «Даниэль, пожалуйста, помоги мне».  
> Игрок входит.  
> На стене висит огромное зеркало.  
> В отражении за спиной Даниэля стоит его напарник.  
> Но когда игрок оборачивается, никого нет.  
> В зеркале напарник медленно поднимает руку.  
> А затем показывает пальцем вверх.  
> В этот момент над Даниэлем что-то шевелится.  

**Build notes.** The voice is Elliot's, who should be at the desk. The bathroom mirror is F1.6. When the player looks up, there is a sagging, moving ceiling tile and nothing else. The hand that points is slightly too long. First real lesson of the game: look up.

### E10.2 Room 412: the man on the bed (floor 4)

> В одном из номеров обнаруживает человека, сидящего на кровати.  
> Тот просит помочь.  
> Даниэль подходит.  
> Человек начинает рассказывать, что провёл здесь девять лет.  
> Но в какой-то момент перестаёт говорить.  
> Медленно поднимает голову.  
> И говорит:  
> «Ты ведь тоже здесь остановился?»  
> Затем его тело начинает двигаться.  
> Слишком быстро.  
> Слишком неправильно.  
> Игрок должен успеть выбраться.  

**Build notes.** One of the at most five dangers of the game (C5). He tells his story for as long as the player listens: four short parts `[ДОБАВЛЕНО]`:

> **Человек:** — Помогите мне встать. Ноги совсем не слушаются. `[ДОБАВЛЕНО]`  
> **Человек:** — Девять лет. Сначала я считал завтраки. `[ДОБАВЛЕНО]`  
> **Человек:** — Здесь хорошо кормят. Только никто не спрашивает, когда вы уезжаете. `[ДОБАВЛЕНО]`  
> **Человек:** — По ночам в стене кто-то учится говорить. У него уже почти получается. `[ДОБАВЛЕНО]`  

Then the owner's line, and he unfolds. The way out is 6 m and one door. Out of the room it doesn't follow. Later the bed is made. 311 and 412 are different men: one had a body, the other never did.

### E10.3 Generator room: the radio on the floor (floor 9)

> Находят открытую дверь технического помещения.  
> Внутри никого.  
> На полу лежит его рация.  
> Из неё слышится:  
> «Не пускайте его наверх».  
> Затем голос:  
> «Он уже наверху».  
> Игрок поднимает голову.  
> На потолке что-то быстро исчезает в вентиляции.  

**Build notes.** Not one of the team any more: the radio is an old model from 1994 with the name R. REID. It speaks once when picked up. The staff opening "один из сотрудников уходит проверить генератор" is replaced by 3.6. A glimpse on the ceiling, one of the best places to teach looking up.

### E10.4 Cinema (floor 6) `[ADDED]`

The projector starts when the projection room has power. An empty corridor, filmed from the ceiling. After half a minute a man with a tool bag walks through the picture. In the third row somebody has left a warm seat. The fuse is in the projector's lid, so taking it stops the film, and the picture freezes on the corridor with nobody in it.

### E10.5 Room of failed defences (floor 10)

> Даниэль находит старые служебные помещения и понимает, что сотрудники пытались построить специальные защитные конструкции.  
> Но они не помогли.  

**Build notes.** `[ADDED]` Steel mesh under the ceiling, smooth plates on the walls, spikes on the vents, bells on strings. Every one was got round, not broken: the mesh is unscrewed from above, the bells are tied up with thread. N5 in E12 is here.

---

## E11. Extra lines for the team

> **ДОПОЛНИТЕЛЬНЫЕ ДИАЛОГИ И СЛУЧАЙНЫЕ СОБЫТИЯ**  
> Эти реплики используются между основными сценами, чтобы комплекс не ощущался пустым.  
> **САРА — дополнительные разговоры**  
> При осмотре старой фотографии:  
> — Люди на этих фотографиях выглядят счастливыми. Интересно, знали ли они, что находится под ними.  
> При обнаружении медицинского оборудования:  
> — Здесь лечили гостей или сотрудников?  
> При обнаружении детской игрушки:  
> — Странно. Я не думаю, что в отеле было много детей.  
> После встречи с Постояльцем:  
> — Я не хочу больше слышать свой голос из чужих ртов.  
> При возвращении на ресепшен:  
> — Ты замечал, что здесь всегда пахнет свежими цветами?  
> При долгом молчании:  
> — Даниэль, ты меня слышишь?  
> — Я просто хочу убедиться, что ты всё ещё здесь.  
> **ТОМАС — дополнительные разговоры**  
> При осмотре старых документов:  
> — Не все документы заслуживают внимания.  
> При обнаружении закрытых помещений:  
> — Не открывай всё, что можешь открыть.  
> При вопросах о прошлом:  
> — Некоторые вещи лучше оставить в прошлом.  
> При повторном упоминании B-12:  
> — Я уже сказал тебе не ходить туда.  
> **ЭЛЛИОТ — дополнительные разговоры**  
> При обнаружении старого компьютера:  
> — Я бы многое отдал за нормальную современную систему.  
> При включении камер:  
> — Отлично. Теперь у нас есть глаза. Жаль, что они видят то, чего нет.  
> При встрече со Слушателем:  
> — Это что-то вроде летучей мыши?  
> При появлении странных звуков:  
> — Я официально ненавижу это место.  

**When they play** `[ADDED]`. Once each, only from the person who is really there or really on the radio. Sara: until E6. «Ты замечал, что здесь всегда пахнет свежими цветами?» belongs to the walk to the pool. Thomas: until 5.2. Elliot: until 3.5. His line about the bat comes by radio right after 3.3, and the one about the old computer in the first call after the player finds one on floor 1. «Я не хочу больше слышать свой голос из чужих ртов» fits after 2.4.

---

## E12. Documents, signs, screens

### Extra documents

> **ДОПОЛНИТЕЛЬНЫЕ ДОКУМЕНТЫ**  
> **Документ — правила для персонала**  
> **BELLMONT HOTEL**  
> **STAFF NOTICE**  
>
> 1. Не разговаривайте с гостями через вентиляцию.
> 2. Не открывайте двери, если человек за ними не назвал номер комнаты.
> 3. Не отвечайте на телефонные звонки после 23:00.
> 4. Не позволяйте гостям находиться в техническом секторе B-12.
> 5. Если гость сообщает, что видел самого себя, немедленно сообщите управляющему.
> 6. Не спрашивайте у регистратора о номере 713.
> 7. Не оставайтесь в помещении, если слышите собственный голос из пустой комнаты.
>
> **Документ — отчёт охраны**  
> **NIGHT SECURITY REPORT**  
> 02:14 — Обнаружен человек в коридоре третьего этажа.  
> 02:16 — Человек исчез.  
> 02:19 — На камере обнаружен тот же человек в другом конце здания.  
> 02:25 — Сотрудник охраны подтвердил, что видел себя на записи.  
> 02:31 — Сотрудник покинул пост.  
> 02:47 — На посту никого не обнаружено.  
> 03:05 — Камеры продолжают показывать сотрудника.  
> **Документ — письмо управляющего**  
> Я построил этот отель, чтобы люди могли забыть о внешнем мире.  
> Здесь не было шума городов, не было холодного ветра и не было необходимости покидать помещение.  
> Я думал, что создаю идеальное место для отдыха.  
> Но однажды понял, что не мы выбираем, кто здесь остаётся.  
> Некоторые гости никогда не выписываются.  
> Некоторые номера никогда не освобождаются.  
> А некоторые гости вообще никогда не приезжали.  
> **Документ — последняя записка**  
> Если вы нашли эту записку, значит, вы уже слышали его.  
> Не пытайтесь понять, где он находится.  
> Не пытайтесь найти его следы.  
> Не пытайтесь выяснить, сколько их.  
> Самое страшное — не то, что он может оказаться рядом.  
> Самое страшное — то, что вы можете услышать его голос и не понять, что это уже не вы.  

| Document | Where |
|---|---|
| Правила для персонала | Staff rest room, floor 9 |
| Отчёт охраны | Monitor room, floor 9 |
| Письмо управляющего | Suite 701 |
| Последняя записка | Floor 11, survey camp |

Documents that belong to scenes are in their scenes: 1.2, 1.3, 2.3, 2.5, 3.2, 3.4, 3.6, 4.4, 4.4a, 5.1, 6.4, 7.2.

### Added documents `[ДОБАВЛЕНО, PROPOSAL Q1]`

Short, and only what the script needs but doesn't say.

**N1. Travel order, 1994** (manager's office, floor 10)

> Группа обследования, 13 октября 1994 года. `[ДОБАВЛЕНО]`  
> Т. Рид (старший), Р. Рид, Д. Морроу, Э. Грей, Э. Миллер. `[ДОБАВЛЕНО]`  
> Сопровождающий исследователь: д-р Хейл. `[ДОБАВЛЕНО]`  

**N2. Final report, official copy** (floor 5, records)

> Прибыло: пять. Вернулось: два. `[ДОБАВЛЕНО]`  
> Вернувшиеся, Морроу и Грей, здоровы. О пребывании в отеле не помнят. `[ДОБАВЛЕНО]`  
> Подпись старшего группы вымарана. `[ДОБАВЛЕНО]`  

**N3. Sara's notebook** (floor 7, after E6)

> Мама уехала сюда 13 октября. В отчёте два имени, которые я знаю. `[ДОБАВЛЕНО]`  
> Спросила Даниэля, работал ли он на таких объектах. Он сказал: «Не на таких». Он не врёт. Он правда не помнит. `[ДОБАВЛЕНО]`  

**N4. Letter to the owner, 1968** (floor 1, office): the cavity was found on the lowest building level. *«Мы велели рабочим не шуметь. Оно начало шуметь само».* `[ДОБАВЛЕНО]`

**N5. Note on the defences, 1993** (floor 10, E10.5): *«Сетка держит всё, что хочет войти. Оно не хочет войти. Оно уже внутри».* `[ДОБАВЛЕНО]`

**N6. Doctor's card, 1994** (floor 5): *«Пациент утверждает, что проснулся не в своём теле. Голос в норме. Голос его».* `[ДОБАВЛЕНО]`

### Signs and screens

> **ТЕКСТЫ ДЛЯ ОКРУЖЕНИЯ**  
> **Таблички отеля**  
>
> * PLEASE ENJOY YOUR STAY.
> * GUESTS ONLY.
> * STAFF ACCESS.
> * PLEASE KEEP YOUR VOICE DOWN.
> * DO NOT ENTER.
> * FLOOR 0 — STAFF ONLY.
> * ROOM 713 — OCCUPIED.
> * WE HOPE TO SEE YOU AGAIN.
>
> **Сообщения на компьютерах**  
> Система регистрации:  
> Welcome to Bellmont Hotel.  
> We hope you enjoy your stay.  
> Служебный компьютер:  
> WARNING: UNAUTHORIZED FLOOR DETECTED.  
> Камеры наблюдения:  
> CAMERA 04B — OCCUPIED.  
> Неизвестное сообщение:  
> THERE ARE MORE GUESTS THAN ROOMS.  
> Последнее сообщение:  
> YOU ARE NOT CHECKED OUT.  

| Text | Where `[ADDED]` |
|---|---|
| PLEASE ENJOY YOUR STAY. / WE HOPE TO SEE YOU AGAIN. | Two sides of one board at the lift hall, floor 1 |
| GUESTS ONLY. / STAFF ACCESS. / DO NOT ENTER. | Floors 2 to 8 / service doors / B-12, welded door |
| PLEASE KEEP YOUR VOICE DOWN. | Every guest corridor. Reads as good manners at first |
| FLOOR 0 — STAFF ONLY. | Behind a cupboard on floor 10. The only sign that names it |
| ROOM 713 — OCCUPIED. | Key tag (C8) |
| Welcome to Bellmont Hotel… | Reception computer, normal state |
| WARNING: UNAUTHORIZED FLOOR DETECTED. | Service computer, floor 9, when the player returns after 6.2 is powered, or floor 10 |
| CAMERA 04B — OCCUPIED. | Monitor room, after 3.5 |
| THERE ARE MORE GUESTS THAN ROOMS. | Reception computer after E6 |
| YOU ARE NOT CHECKED OUT. | Reception computer in 7.2, before the phone rings |

**Smaller things to print:** room service menu 1994, a brochure, fire plan of each floor, laundry lists, a chess problem. Plain hotel English. No jokes, no hints.

---

# PART F. LOOK, SOUND, TECH

## F1. PS2 graphics

The goal is a lost survival horror disc from 2003, the year the story is set. **This is not the PSX look.** Several things that were right for The Third Voice are wrong here.

### F1.1 What changes from PSX to PS2

| | PSX (The Third Voice) | PS2 (this game) |
|---|---|---|
| Resolution | 360 lines, sharp square pixels | 720 lines, soft (the owner's wish, 24 Dec 2026; before 448). Real PS2 games drew about 512×416 to 640×448 |
| Upscaling | Nearest neighbour | Smooth, as on a TV tube |
| Textures | Blocky, no filtering | Bilinear filtering and mipmaps, 256 colours each |
| Texture mapping | Warps | Correct perspective |
| Vertices | Wobble | Steady |
| Dithering | Strong, visible | Faint, only in dark gradients |
| Characters | A few hundred triangles | About 3,000 to 6,000 |
| Light | Flat | Baked per vertex, plus one real flashlight with a real shadow |
| Signature effects | Grain, fog | Film noise, soft bloom, short motion trails, layered fog, wet highlights |

### F1.2 Renderer spec

| Item | Setting |
|---|---|
| Internal size | 1280×720 at 16:9, smoothed edges (the owner's wish, 24 Dec 2026). Menu: 448 / 720 / 1080 lines |
| Texture filter | `LinearFilter` with `LinearMipmapLinearFilter`, anisotropy 1 or 2 |
| Texture sizes | 512×512 for surfaces, 2048×2048 for people (the owner's wish, 24 Dec 2026: more detail everywhere; before 256) |
| Colours | Full colours, ACES tones (the owner's wish, 24 Dec 2026; before 256 colours per texture) |
| Materials | One shader for everything, with normal maps, roughness, ambient occlusion, light under the skin, a rim of light, reflecting floors, caustics (the owner's wish, 24 Dec 2026; before Lambert only) |
| World light | Baked into vertices (F1.3). What comes through doors is worked out in the shader, with the shadows of whoever stands there (`world/light.js`, `gates`) |
| Moving light | The flashlight: one spotlight with a 1024 shadow map. A fixed pool of 4 small point lights without shadows for lamps close to the player |
| Shadows of creatures | From the flashlight, real. From ceiling lamps, a soft dark blob that slides over wall and ceiling. That blob is the "movement of a shadow" sign |
| Fog | Per zone, coloured, starting close. Plus 2 or 3 slow transparent fog sheets on floors 8, 9 and 11 |

**Post pass, in this order:** flashlight glow and lamp bloom (quarter-size blur, added back softly) · motion trail (8 to 12% of the last frame, up to 30% when wounded) · colour grade per floor · film noise (soft, moving, stronger in the dark, about 6%) · faint 4×4 dither in the darkest third · soft vignette · smooth upscale. Optional «Телевизор» mode adds fine scanlines and a slight blur sideways. Every strength in one config file.

### F1.3 Vertex light, the heart of the look `[ADDED]`

- Split walls, floors and ceilings into quads of 0.5 to 1 m.
- When an area is built, work out for each vertex how much light it gets from up to **four lamp groups** (for example: ceiling lamps, wall lamps, emergency lamps, a spill from the next room), with shadow rays against the room. Store it as one four-part vertex attribute.
- The shader adds the four groups, each times a colour. Changing that colour switches or flickers a whole group **with no real lights at all**. It costs nothing, and it looks like the era.
- Darken corners, the ceiling edge and the space above doors a bit more than physics would. The ceiling must always have places the eye can't quite read.

### F1.4 Budgets for 60 FPS on an RTX 3050 Ti laptop

| | Budget per frame |
|---|---|
| Triangles | 200,000, reflection included (300,000 out of doors with people; since 25 Dec 2026, still 60 FPS) |
| Draw calls | 250. Merge static geometry per room and material |
| Skinned models | 3 near, and none for crowds |
| Texture memory | 250 MB |
| Download | Under 120 MB, voices included |

A PS2 drew a good deal less than this. The spare room is for the Guest's solver, the water reflection and steady frames, not for more detail.

**Crowds:** the standing people (5.3a) and sleepers (6.4) are merged still models with 6 bodies and 8 heads. Breathing is a shader that moves chest vertices. A single figure swaps to a real skinned model when it must move.

### F1.5 Colour by floor

Use the "Look" column in B2. Warm at the top, colder with depth, nearly grey on Floor Zero, black and one lamp in the cavity. Strong red appears only in uniforms and one carpet, so the eye always finds the Registrar and the Duty.

### F1.6 Reflections

One reusable module for the mirror in 206, the glass cabinet in 5.5, bathroom mirrors, the pool, the steel wall in 6.6 and the lift in 7.1a.

- Render the scene again from the mirrored camera at half size, near clipping at the mirror plane, only when the surface is in view, only for the current and the next room.
- Per-surface layers decide who exists only in the reflection (the figure in 206, the Mother, the being in 4.3, Sara on the ceiling in 6.6 and 7.1a) and who only in reality.
- Water: add slow ripples and dirt, and keep figures readable. The rule in D7 depends on it.
- Never two reflecting surfaces in one view.

### F1.7 Interface

Title, guide and menus on plain black, white serif, few words (the owner's wish, 24 Dec 2026). On the title only the key 713 hangs from above. After Start the keys, a word each. Subtitles small, with the speaker's name as in D3.4. The map and the notes page (C1, C2) are paper, drawn on a canvas, not menu windows.

---

## F2. Models

### F2.1 Characters and creatures

| Model | Triangles | How |
|---|---|---|
| **The Guest** (D1, D2) | 7,000–8,000 | Blender, by hand. The most important asset. Block it out, test it moving, then sculpt |
| Sara, and Sara on the ceiling | 4,500 each | MakeHuman base through the existing pipeline (F6). The second has reversed knees and long arms and shares the head |
| Daniel: photograph, camera pictures, double, arms | 4,500 | Same pipeline |
| Elliot, Thomas | 3,500 each | Same pipeline. Seen in the prologue, on photographs, Elliot asleep in 418 |
| The Registrar, the Duty | 4,000 each | Same uniform, two heads. Eyelids and mouth separate |
| The Mother (D7) | 4,500 | Blender, hair strips |
| The Listener (D5) | 2,500 | Blender |
| The man in 412 | 3,500 | Unfolds into the Guest: same skeleton for the arms and spine |
| Crowd bodies and heads | 1,200 each | Reduced from the characters above |

### F2.2 Items and props

- **Held or looked at closely** (300 to 900 triangles, 256×256 texture): map folder, flashlight, batteries, screwdriver, multimeter, pliers, medical bag, dressings, fuses, cable, keys with brass tags, staff card, hand radio, cassette, photographs, register, notes, coffee cup, toy boat.
- **Machines:** switch panels, telephone, television, computer with tube screen, camera monitors, recorder, projector, pumps, fans, generator, lift controls.
- **Hotel kit** (50 to 600): doors with transom, key board, front desk, lamps, beds, wardrobe, armchair, suitcase, false window, trolley, ceiling tiles, grilles, pipes, rails, both lift cabins, bath, basin, cot, hospital bed, cinema seats, sun loungers, signs.
- **One place only:** the car, the façade, the cavity and its lift tower, the walls of belongings.

### F2.3 Tools

Blender 5.3 is the current version. **Blender MCP** (install for Claude Code: `claude mcp add blender uvx mcp-for-blender`) can also fetch free Poly Haven textures and models. **Sculta** builds clean hard-surface parts from code and exports `.glb`: right for pipes, lamps, fittings and the lift, wrong for creatures. It's free, GPL.

---

## F3. Free sources (checked December 2026)

Open each page again before downloading and check the price is still $0.

| Source | What | Price and licence |
|---|---|---|
| Poly Haven | Textures, models: wallpaper, carpet, plaster, rock, tile | Free, CC0 |
| ambientCG | Textures | Free, CC0 `[CARRIED OVER, not rechecked]` |
| MakeHuman asset packs | People, clothes, skins | CC0 according to The Third Voice's credits file |
| «Free Victorian hotel tile set» (tiltamoose, itch.io) | 18 hotel hallway pieces, `.blend` and `.fbx` | Name your own price, $0 allowed, CC0 |
| «PSX - Hotel Asset Pack» (NaiveGoblin, itch.io) | Corridors, corners, hotel door, two rooms, one `.glb`, 1K textures | Name your own price, CC BY 4.0: credit needed |
| «PSX style modular vents» (valsekamerplant, itch.io) | Vent pieces | Name your own price, CC0 |
| «3D Retro Plumbing & Wiring» (chilly-durango, itch.io) | Breaker, fuse, pump, generator, pipe with valve, transformer | Free, CC0. Exactly the props for floor 9 and the pump station |
| «Low Poly 3D PSX Horror Game Asset Pack» (Devil's Workshop, itch.io) | 110+ room objects without textures | Name your own price, free for any use |
| Mixamo | Human animations | Free, needs an Adobe ID: the owner signs in |
| Sonniss GDC 2026 bundle | 7.47 GB of professional sounds | Free, royalty-free |
| Freesound | Single sounds | Free, login needed. CC0, CC BY or CC BY-NC: check each one |
| Pixabay | Sound effects | Free, no credit needed |
| OpenAIR (University of York) | Real room echoes | Mostly Creative Commons, differs per item |

**Skip:** «PSX-PS1 Room Prop Pack» (from $1) and «PSX Industrial Environment Asset Pack» (its files start at $2.99).

Packs made for PSX are a starting point. Give them more triangles where the outline is too angular, and new 256-colour textures, so everything belongs to one game.

---

## F4. Voices

- Build `src/data/lines.json` from part E (C10.2). The owner generates the audio in ElevenLabs. **A missing file never blocks the game:** show the subtitle for its estimated time.
- The current model family is **Eleven v4**: it supports Russian and takes direction in square brackets, such as `[whispering]`, `[shouting]`, `[crying]`. It has no speed or style slider and doesn't read SSML. Its own page calls the tags "not perfect yet", so plan two or three takes for the key lines. (Checked December 2026.)
- Tags go into the export for ElevenLabs only, never into subtitles.
- Export one text file per character with line IDs, like The Third Voice's `voice-scripts/`. Its tools for cutting long takes (`tools/analyze.html`, `tools/splitter.html`) can be reused.

**How much there is to record** (counted by script from part E and D8, repeats included):

| Voice | Lines in scenes |
|---|---|
| Даниэль | 208 |
| Сара | 132 |
| Томас | 71 |
| Эллиот | 63 |
| Остальные (номера, записи, телефон) | 52 |
| Постоялец, чужими голосами | 40 |
| Регистратор | 20 |
| Мать | 14 |
| Голос отеля, лифта, телевизора | 11 |
| Двойник (голос Даниэля) | 7 |
| Слушатель | 5 |
| Дежурный | 5 |
| **All scenes** | **628**, about 2,222 words |
| Free creature lines (D8) | 76, some in both lists |

| Voice | Direction |
|---|---|
| Даниэль | 34, low, tired, precise. Fear makes him quieter |
| Сара | 31, warm, quick. **False Sara: same voice, same settings.** The difference is in the text and the pauses |
| Томас | 52, dry authority that wears thin. Breaks only in 7.1 |
| Эллиот | 29, fast, joking. In 6.4 slow and content |
| Регистратор, голос отеля, голос лифта, телевизор | One actor's voice, ageless, every word equally weighted |
| Дежурный | Another man, the same politeness |
| Мать | Female, very close, wet room. Hums D7 |
| Человек в 311, человек в 412 | Two different old men, hoarse and gentle |
| Слушатель | Whisper with breath in it, no gender |
| Неизвестный голос, Роберт | Male, 40, far away, tired |
| Исследователь, сотрудник, голоса на кассетах | Two men, one woman, a child of about 6 (an adult voice made younger). Tape sound |
| Диктор во вступлении; рассказчик перед ним `[ADDED]` | Male, calm, official; another man, about 60, warm and unhurried, like a documentary |

Daniel without words: breathing at rest, after running, held; pain in three strengths; a limp. **No gasp after scares.**

**Processing** `[ADDED]`

- **Radio:** 350 to 3,000 Hz, light clipping, a click at both ends, breaks when deep.
- **Imitations** play the clean recording with exactly one flaw (D3.4). Never a "monster filter".
- **Vent:** short metal echo, slightly late.
- **The Guest's own voice:** 7.1a.

---

## F5. Sound

**No score.** The only music is played by things in the hotel: the car radio, speakers, a lobby radio, the Mother. `[ADDED]` The first concept says the same of the Guest's presence: only the environment.

**Engine.** Reuse The Third Voice's: 3D sources with HRTF, muffling through walls and doors, one echo per zone, separate voice and effects volume, a limiter. New here: the "above" filter (D4.3), the wrong-room echo for imitations, fan masking (C4), doubled steps in water (E5).

| Group | Sounds |
|---|---|
| Hotel, alive | Lift motor, cable, doors, bell · steps on carpet · talk through a wall without words · television · room phone (UK double ring) · trolley · dishes · dumb waiter |
| Building | Ventilation at three strengths · fans starting · pipes, steam, drips · tube lamps · fuse, breaker, relay · tile shifting, falling · dust trickle · grille rattle |
| Prologue | Rain on the car, wipers, engine, tyres on gravel, sea, wind at the doors |
| Paper | Map unfolding, folding, a pencil line. **One soft paper sound of its own for a map lie** (C1.5) |
| Guest | КЛАК ×8 · scratching (1.7, 2.4) · spur on plaster, metal, rock · weight on tile · gap squeeze · breath · throat opening · unfolding |
| Its laugh (3.2) | Two takes: wrong, and almost right |
| Listener | Human breathing ×4 · crawl on tile, metal · ears brushing · lunge |
| Duty | Cloth, white glove on brass. **No steps, ever** |
| Mother | Humming, 3 takes · drifting water · hands breaking the surface · child crying (4.3) |
| Sleepers, standing people | Joint slow breathing · thirty people breathing in · cloth |
| Daniel | Steps on carpet, tile, metal, wood, water, rock (4 each) · clothes · flashlight, battery · bandage · furniture · doors by type |
| Cavity | 24 to 30 whispering voices · crank, brake, counterweight · deep air |
| Three knocks | **One recording, unchanged every time.** The final one is dry and metallic |

**Loudness:** room tone near −45 dB, steps near −25 dB, only the four loud scares above −10 dB. Measure in the game, not in the file.

---

## F6. Reuse and lessons from The Third Voice

The owner's finished game is on the same PC in a folder called `horror`, and in the repository `splx222/horror---ThirdVoice`. It's the owner's own code, so copy what fits. Ask for the folder if you can't find it. **Copy, never edit the original.**

| Module there | Use here |
|---|---|
| `src/engine/player.js`, `input.js` | Movement, crouch, keyboard lock. Change view angle, add wounds, stamina, water |
| `src/engine/renderer.js` | Structure of the low-res pass. The PSX shader is replaced by F1.2 |
| `src/world/layout.js`, `area.js` | Rooms as rectangles, walls and doors generated without overlaps. Extend with ceilings, transoms, vents and the surface graph (D3.3) |
| `src/world/clutter.js`, `furnish.js`, `surfaces.js` | Filled drawers and furniture. Needs hotel furniture |
| `src/interaction/*` | Doors, drawers, hand movement, examining documents |
| `src/engine/hands.js`, `arms.js` | Daniel's arms. New sleeve |
| `src/audio/engine.js`, `dsp.js`, `synth.js` | F5 |
| `src/world/mirror.js` | Start of F1.6 |
| `src/echo/chase.js` | Example for sight, hearing, memory of places |
| `assets-src/characters/source/pipeline/` | Blender scripts that build people from free CC0 MakeHuman parts. Use for all human characters |
| `tools/e2e/`, `tools/bot.js` | Test runner, playthrough bot, checks for floating objects and overlapping faces |
| `vite.file.config.js`, `standalone/`, `tools/make-audio-pack.mjs` | The version that starts by double click |

### Lessons already paid for

These cost real time in The Third Voice. Follow them from day one.

- **Never change the number of lights.** Three.js recompiles every material when the count changes, and the picture freezes. Keep a fixed pool and set unused ones to zero.
- **Compile shaders in advance, into the same kind of render target the game draws to.** Otherwise each material stalls 0.1 to 0.5 s when first seen.
- **Build areas a few milliseconds per frame** in the background, and draw them once off screen before the player arrives. Lift rides and shafts hide this.
- **Two faces in one plane flicker.** Let the layout generate walls so they never overlap, and give labels and papers a small depth offset.
- **Merge static furniture** per material. It cut one area from 1,630 to 475 draw calls.
- **Request mouse lock inside the click on Start**, before loading sound, or Chrome refuses it.
- **Time voice lines by the audio clock**, so pausing doesn't cut them.
- **Every scene must set up its own world** (doors, lights, items), so "Continue" and `?scene=` work. A gate left shut after loading once blocked an ending.
- **Automated tests must fake mouse lock**, or they grab the owner's real mouse.
- **Test by walking**, not only by teleporting. Teleport tests missed the blocked exit.

---

## F7. Tech

### F7.1 Stack

| Part | Choice | Note (checked December 2026) |
|---|---|---|
| 3D | **Three.js**, `WebGLRenderer` | Version 0.188 is the latest on npm. Pin the exact version. The newer WebGPU renderer isn't needed, and one 2026 guide says some scenes run slower on it |
| Build | **Vite** | 8.4 |
| Language | JavaScript modules | As in The Third Voice |
| Fast rays | **three-mesh-bvh** (MIT) | 0.10. For grip search, light baking and line of sight |
| Models | glTF binary (`.glb`) | `@gltf-transform/cli` 4.5 (MIT) for shrinking and palette textures |
| Tests | Playwright | Already set up in The Third Voice |

Changed in recent Three.js versions, so old examples may mislead: `PCFSoftShadowMap` is gone (use `PCFShadowMap`, which is soft now), and `Clock` is replaced by `Timer`.

### F7.2 Folders

```
hotel-bellmont/
  CLAUDE.md  ASSET_CREDITS.md  README.md  index.html  package.json
  docs/          decisions.md, later.md, test notes
  src/
    engine/      renderer, post, reflect, player, input, hands
    world/       layout, ceilings, vents, vertex light, surface graph, lifts, floors/f01.js … f11.js, f00.js, outside.js
    map/         truth.js, shown.js, paper.js (drawing), marks.js, anomalies.js
    systems/     bag, panels, wounds, flashlight, noise, notes, safe places, saves, director
    interaction/ doors, search, devices, documents, photographs
    creatures/   guest/ (spine, grips, brain, mimicry), listener.js, duty.js, mother.js, crowd.js
    story/       prologue.js, ch1.js … ch6.js, floor7.js, finale.js, optional.js, events.js
    companion/   sara.js
    audio/  ui/  data/ (lines.json, documents.json, rooms.json, tuning.js)
  public/assets/ models, textures, audio/voice, audio/sfx (each folder under 25 MB)
  assets-src/    Blender files, raw sound
  tools/         tests, bot, builders, extract-lines
```

- **`rooms.json` is the heart.** Every room once: id, floor, purpose, shape, doors, ceiling, vents, lamps, objects, both states, story. The level, the true map, the surface graph and the tests all read it. So the map can never disagree with the hotel unless a MAP event says so.
- All numbers from parts C and D live in `data/tuning.js`, with the same names.
- Only the current floor and the way to the next are in memory. Lift rides and stairs hide the change.

### F7.3 The director

One module answers one question: *may this start now?* It knows the seed, the scene, recent signs, the budgets for voices (D3.4), encounters (C5.1), loud scares and events (C9). Creatures and events ask it. Nothing starts by itself. With `?debug` it shows the Guest's position on a floor plan, its state, both map records, and the reason for the last yes or no.

### F7.4 Tests

- `?scene=3.4` sets up the whole world for that scene: position, doors, power, items, map, lines already spoken.
- A **walking bot** goes through the game from title to title with fixed seeds.
- **Text test:** every owner's line in `lines.json` and `documents.json` equals this file, letter for letter.
- **Room test:** every room can be reached, left, and has all five points of C3.2.
- **Picture test:** one screenshot per room, side by side with the last version.

---

# PART G. DEVELOPMENT PHASES

## G1. How the phases work

The order is the owner's:

> first phase is whole map building, second is map refinement, third is making the map feel alive and full, fourth making the map have purpose. Fifth, adding graphics shaders and whatever, making the game feel like ps2 inspired graphics. Then like model development, character models, item models. Then wiring it all in. … then, stress testing, and maybe after something like optimization.

| Phase | Name | In one sentence |
|---|---|---|
| 0 | Setup `[ADDED]` | An empty project that starts, tests and saves |
| **1** | **Build the whole map** | Every floor and room in plain grey, walkable from the car to Floor Zero |
| **2** | **Refine the map** | Sizes, routes, sight lines and ceilings are right |
| **3** | **Make it alive and full** | Furnished rooms with small stories, water, lamps, sound |
| **4** | **Give it purpose** | Keys, power, items, documents, the paper map: exploring becomes the game |
| **5** | **PS2 graphics** | Shaders, light, fog, film noise |
| **6** | **Models** | Items, then people, then creatures |
| **7** | **Wire everything in** | Script, creatures, lying map, voices |
| **8** | **Stress testing** | Break it, then fix it |
| **9** | **Optimisation** | 60 FPS everywhere, small download |
| 10 | Final playthrough `[ADDED]` | From title to title with nobody helping |

**How to work through a phase**

1. The owner says, for example: *"Read phase 3 in G2 and the sections it names, then do phase 3."*
2. Work from the sections in "Read", and read them again in full before you start, using the line numbers in A1. Ignore the rest. For every phase also read **A2**.
3. Write a short plan of parts, each of which can be tried out by itself. Big phases have parts already.
4. Leave out everything under "Not yet", even if it's tempting. Write ideas in `docs/later.md`.
5. At the end, check each "Done when" point, show the owner what to try, and stop.
6. Write what was decided in `docs/decisions.md`, so the next session knows.

**A suggestion, not a phase** `[PROPOSAL]`: during phase 1, spend one or two days on a separate test page with one grey corridor and a grey Guest crawling over its ceiling (D2, D3.3). It is the hardest piece of the whole game. If it doesn't work, it's better to know before ceilings and vents exist for twelve floors.

---

## G2. The phases

### Phase 0. Setup `[ADDED]`

| | |
|---|---|
| **Goal** | A project that runs, with the owner's own tested modules in it |
| **Read** | A1, A2, A3, F6, F7.1, F7.2, F7.4, C11 |
| **Build** | Folders · Vite and the double-click version · player movement, crouch, mouse lock, copied from The Third Voice · `?scene=` and `?debug` · test runner · three save slots with a version number |
| **Not yet** | Any room of the hotel |
| **Done when** | An empty room opens both ways at 60 FPS · walking, running and crouching feel as in The Third Voice · saving and loading put the player back in place |

### Phase 1. Build the whole map

| | |
|---|---|
| **Goal** | The entire hotel exists, in grey boxes, and can be walked from one end to the other |
| **Read** | **B1, B2, B3** (all) · A4.4 (settled clashes) · D3.3 (the Guest's routes need ceilings and vents) · D4.2 (heights and what can be seen) · F7.2 (`rooms.json`) · F6 (layout modules, lessons) |
| **Build** | `rooms.json` for every room in B2 with its purpose in a sentence · walls, floors, doors, stairs, lifts, shafts, vents, transoms · **ceilings as real shapes, never a flat lid** · all numbered doors, openable or not · outside: road, forecourt, façade · Floor Zero from 6 corridor modules · the cavity · plain light so everything can be seen |
| **Work in parts** | 1a floors 1 and 9 · 1b floors 2, 3, 4 · 1c floors 5, 6, 8 · 1d floors 7, 10, 11 · 1e outside and floor 0 · 1f all lifts, stairs and shafts together |
| **Not yet** | Furniture, textures, story, creatures, locked progress. All doors open with a debug key |
| **Done when** | The bot walks from the car to Floor Zero and back up to reception · all 86 room numbers exist, 713 and 714 included as extra doors · every ceiling has a route for the Guest · no two walls lie in one plane · somebody with only the plan in hand finds room 408 |

### Phase 2. Refine the map

| | |
|---|---|
| **Goal** | The grey hotel is already pleasant and a little uneasy to walk through |
| **Read** | B1 (rules for every floor), B2, B3 · A2 (preferences) · C8 (safe places) · D4.2 (sight lines upward) · D6 and C5.1 (distances at which creatures are seen) · the build notes of scenes with special spaces: 0.3, 1.7, 2.4, 3.3, 4.2, 5.3a, 5.4, 5.5, 6.3, 6.7 |
| **Build** | Real sizes and proportions · bends and corners · long views for scenes that need them · shortcuts back to floor 1 · where the player should feel close walls and where space · landmarks, so each floor is recognised without a sign · trim, skirting, door frames, steps |
| **Not yet** | Loose furniture, final textures |
| **Done when** | The owner has walked every floor and signed it off · nobody gets lost for more than two minutes on floors 1 to 4 · no corridor is a straight tube with doors both sides · each scene's space has been measured against its notes · `rooms.json` is frozen: later changes go through `docs/decisions.md` |

### Phase 3. Make it alive and full

| | |
|---|---|
| **Goal** | Every room looks used, by somebody in particular, a moment ago |
| **Read** | **C3** (all, above all C3.2) · B2 (look), B4 (what happened here) · E10, and the places described in part E, without dialogue · E12 (signs, posters) · C9 (small changes) · F2.2 (list of props) · F3 (free sources) · F5 (room tone) |
| **Build** | Furniture and clutter with simple or free models · the sentence "who was here" for every open room, told by objects · first **and second state** of each room · working lamps, taps, curtains, televisions, radios, phones, drawers · room 408 as the model to copy · signs and printed things · water on floor 8 · room tone, pipes, distant steps |
| **Work in parts** | One floor at a time, in the order of phase 1 |
| **Not yet** | Keys and progress, script scenes, creatures, final shaders |
| **Done when** | Every open room has all five points of C3.2 · three things react in each · the owner can spend ten minutes on any floor without being bored, although nothing happens · no two rooms look copied |

### Phase 4. Give it purpose

| | |
|---|---|
| **Goal** | Exploring is a game: the player knows why to open the next door, and the map in their hands matters |
| **Read** | **C1.1, C1.2, C1.3** (the map, telling the truth for now) · C2 (notes page) · **C3.3, C4** (actions, tools, panels) · **B3** (rings, keys) · C6, C7 (body, flashlight, noise) · C8 (sitting down saves) · C11 · A3 (rhythm of play) · E12 and the documents inside part E |
| **Build** | The paper map that draws itself, with colours and marks · tool bag and all items · panels and repairs, each with its side effect · keys, cards, power, the eight rings · every document readable, with the exact text · wounds, dressings, batteries · notes page · hiding, pushing, throwing · saves · objectives in Daniel's words |
| **Not yet** | Map lies (C1.4), creatures, spoken dialogue |
| **Done when** | The whole hotel can be played from the car to the lift on floor 11 with no story and no monster, and it is already fun · in ring 2 and ring 4 three testers choose three different orders · nobody is ever stuck without an item · every document equals this file |

### Phase 5. PS2 graphics

| | |
|---|---|
| **Goal** | It looks like a lost survival horror disc from 2003 |
| **Read** | **F1** (all) · B2 (look and ceiling columns) · C6.3 (flashlight) · C11 (settings) · F6 (lessons on lights and shaders) · F7.1 |
| **Build** | 448-line picture with soft upscaling · palette textures · vertex light in four lamp groups · flashlight with real shadow · fog, bloom, motion trail, film noise, colour per floor · mirrors and water · false windows · «Телевизор», «Меньше вспышек», brightness test |
| **Work in parts** | 5a one finished corridor and room on floor 3, approved by the owner · 5b mirrors and water · 5c all other floors |
| **Not yet** | New character models |
| **Done when** | A screenshot could pass for a PS2 game, not a PSX one · every object is still readable · lamps switch and flicker with no pause in the picture · every floor has its own colour · floors 1, 8 and 9 hold 60 FPS |

### Phase 6. Models

| | |
|---|---|
| **Goal** | Every placeholder is replaced by a final model |
| **Read** | **6A items:** F2.2, F2.3, F3, C4 · **6B people:** F2.1, B5, F6 (character pipeline), D6 · **6C creatures:** D1, D2, D5, D6, D7 · for all: F1.2 and F1.4 (textures, budgets), D8 only to know when mouths move |
| **Build** | **6A** items, machines, hotel kit · **6B** Sara, Daniel, Thomas, Elliot, Registrar, Duty, man in 412, crowd bodies · **6C** the Guest with its live movement, Listener, Mother · animations and poses |
| **Not yet** | Behaviour and scenes. Each creature gets a test room, nothing more |
| **Done when** | All models of F2 are in a viewer page with their triangle counts · the Guest crosses wall, ceiling, vent and door gap in its test room without sliding or passing through anything · at 12 m in half light testers first take it for a person · the Registrar can go 60 s without blinking · each free asset is in `ASSET_CREDITS.md` |

### Phase 7. Wire everything in

The largest phase. Four parts, in this order.

| **7A** | **The map starts to lie, the hotel starts to act** |
|---|---|
| **Read** | C1.4, C1.5, C2, C8, C9, F7.3, F7.4 |
| **Build** | The director · MAP-1 to MAP-8 · SAFE-1 to SAFE-5 · all events of C9 · field notes, right and wrong |
| **Done when** | Each event can be started with `?debug` and also happens by itself in play · no lie ever hides a needed door |

| **7B** | **The story** |
|---|---|
| **Read** | C10, B5, A4 (all) · then **one chapter at a time**: E1, E2, E3, E4, E5, E6, E7, E8, E9 · E10, E11, E12 · B4 · H1 only for pieces that part E names |
| **Build** | `lines.json` made from this file by script · opening montage · every scene with conditions, variants and repeat visits · Sara as a companion · subtitles with estimated times |
| **Done when** | Every scene from 0.1 to 7.3 plays from `?scene=` and in order · every variant ("Если игрок…") has been seen once · the text test passes |

| **7C** | **The creatures** |
|---|---|
| **Read** | **C5, D3, D4, D5, D6, D7, D8**, C6, C7, D2 |
| **Build** | The Guest's states, encounters and consequences · mimicry with its budget · E-UP, E-CRAWL · Listener, Duty, Mother · scene 6.7 · waking up elsewhere |
| **Done when** | In a two-hour test there are many sightings, few contacts, one or two dangers · every danger in the log meets D3.5 · nobody is ever sent back to a save · the pool's rule is understood without help |

| **7D** | **Voices and sound** |
|---|---|
| **Read** | F4, F5, D3.4, D4.3, D7 (tune), 7.1a (its own voice) |
| **Build** | Recording lists per character for the owner · all voices · the sounds of F5 · echoes, muffling, loudness |
| **Done when** | No placeholder is left · in a blind test people point upward when it is above · its own voice is heard once |

### Phase 8. Stress testing

| | |
|---|---|
| **Goal** | Find everything that breaks before a player does |
| **Read** | G5 (checks) · F7.4 · F6 (lessons) · C1.5 (fair map) · C11 · D3.5 · B3 (order of rings) |
| **Test** | The bot 50 times with 50 seeds · rings in every order · saving and loading in every scene, in lifts, during talks · leaving each talk halfway · running past every scene · refusing every phone and every door · 0 batteries, 0 dressings, critical state everywhere · three hours without a break, memory watched · very slow computer, small window, lost focus, Chrome and Edge · five people who haven't read this file |
| **Not yet** | New content |
| **Done when** | No way to get stuck is left · no error in the log over three hours · all bugs found are fixed or listed with the owner's agreement · testers can say what the Guest did, not only that they were frightened |

### Phase 9. Optimisation

| | |
|---|---|
| **Goal** | 60 FPS everywhere on the owner's laptop, short loading, small download |
| **Read** | F1.4 (budgets) · F6 (lessons) · F7.1, F7.2 · F2 (triangle counts) · G4 |
| **Build** | Measure first, floor by floor · merge static furniture · far doors as pictures · fewer reflections · voices compressed · floors loaded during lift rides · shaders prepared in advance |
| **Not yet** | Changes to what the player sees, unless the owner agrees |
| **Done when** | The slowest place holds 60 FPS, with no pause over 50 ms · first loading under 15 s · under 120 MB · no folder over 25 MB · the picture test shows no difference |

### Phase 10. Final playthrough `[ADDED]`

| | |
|---|---|
| **Goal** | It is one game, not a collection of parts |
| **Read** | A3, A4, E1 to E9 once from start to end, G5, G6. H1 and H2 if a scene still feels thin: they hold spare lines |
| **Do** | Play it all without stopping, three times: careful, hasty, curious · cut what is too much (G4) · balance batteries, dressings, silence · final volume · the version that starts by double click |
| **Done when** | All of G5 is ticked, and the owner says it's finished |

---

## G3. Which phase uses which section

| Section | Phases |
|---|---|
| A1 How to read this file | 0 |
| A2 Decisions and working rules | every phase |
| A3 What this game is | 0, 4, 10 |
| A4 Story key, open questions, weak spots | 1, 7B, 10 |
| B1 The hotel and its floors | 1, 2 |
| B2 Map plan, floor by floor | 1, 2, 3, 5 |
| B3 Routes, keys and progress | 1, 2, 4, 8 |
| B4 What really happened | 3, 7B |
| B5 Characters | 6, 7B |
| C1 The map | 4, 7A, 8 |
| C2 Field notes on the creatures | 4, 7A |
| C3 Exploring rooms | 3, 4 |
| C4 Inventory and tools | 4, 6 |
| C5 Encounters and consequences | 2, 7C |
| C6 The body | 4, 5, 7C |
| C7 Noise, hiding, the original mechanics table | 4, 7C |
| C8 Safe places that stop being safe | 2, 4, 7A |
| C9 Events and small changes | 3, 7A |
| C10 Dialogue, silence and companions | 7B |
| C11 Saving and settings | 0, 4, 5, 8 |
| D1 The Guest («Постоялец»): body | 6 |
| D2 The Guest: movement and sound | 6, 7C |
| D3 The Guest: behaviour | 1, 7C, 7D, 8 |
| D4 The ceiling | 1, 2, 7C, 7D |
| D5 The other creatures: rules, and Слушатель | 6, 7C |
| D6 Дежурный (the Duty) | 2, 6, 7C |
| D7 Мать (the Mother) | 6, 7C, 7D |
| D8 Creature lines for free use | 6, 7C |
| E1 Opening and Prologue | 2, 3, 4, 7B, 10 |
| E2 Глава 1. Первые признаки | 2, 3, 4, 7B, 10 |
| E3 Глава 2. Жилой сектор | 2, 3, 4, 7B, 10 |
| E4 Глава 3. Обслуживание | 2, 3, 4, 7B, 10 |
| E5 Глава 4. Бассейн | 2, 3, 4, 7B, 10 |
| E6 Floor 7: room 713 | 2, 3, 4, 7B, 10 |
| E7 Глава 5. Служебные помещения | 2, 3, 4, 7B, 10 |
| E8 Глава 6. Нулевой этаж | 2, 3, 4, 7B, 10 |
| E9 Финал | 2, 3, 4, 7B, 7D, 10 |
| E10 Optional places between the scenes | 3, 7B |
| E11 Extra lines for the team | 7B |
| E12 Documents, signs, screens | 3, 4, 7B |
| F1 PS2 graphics | 5, 6, 9 |
| F2 Models | 3, 6, 9 |
| F3 Free sources (checked December 2026) | 3, 6 |
| F4 Voices | 7D |
| F5 Sound | 3, 7D |
| F6 Reuse and lessons from The Third Voice | 0, 1, 5, 6, 8, 9 |
| F7 Tech | 0, 1, 5, 7A, 8, 9 |
| G1 How the phases work | every phase |
| G2 The phases | every phase |
| G3 Which phase uses which section | this table |
| G4 If it gets too big | 9 |
| G5 Done checks for the whole game | 8, 10 |
| G6 Adding new material | 10 |
| H1 The first full script, scenes 1 to 21 | 7B, 10 |
| H2 First concept: parts that no longer hold | 10 |

---

## G4. If it gets too big

**Cut in this order:** the cinema film · E10.5 · floor 5 beyond the doctor's office and ward · half of floor 4 · the winter garden · MAP-4 and MAP-5 · E10.3 · the lounge, sauna and baths.

**If testers see the mirror trick coming**, drop the mirror in 206 first, then the cabinet in 5.5. Keep 6.6, and make 7.1a show it only in the last second.

**Never cut:** the map and its lies, the reading corner at reception, room 408, scenes 0.3, 1.6, 2.3, 3.5, the pool, 713, the standing people, 6.4 to 6.7, the finale.

---

## G5. Done checks for the whole game

- [ ] Every scene from the opening to 7.3 exists, in order, and opens with `?scene=`.
- [ ] The opening montage holds nothing strange.
- [ ] Every line, document, sign and screen of the owner is in the game exactly as written.
- [ ] All story text and speech is Russian. Only signs, screens and forms the owner wrote in English are English.
- [ ] Every open room has the five points of C3.2.
- [ ] The map draws itself, keeps the player's marks, and lies only through MAP-1 to MAP-8.
- [ ] Being found never leads to a loading screen. Every consequence of C5 happens in play.
- [ ] At most five dangers and one chase, not counting the rush at a look (D3.2). Hiding is never necessary.
- [ ] The Guest never slides, passes through a wall or appears inside the view.
- [ ] It really is on the ceiling every time E-CRAWL shows it.
- [ ] No more than one free creature line in 8 minutes.
- [ ] The Mother's reflection always shows her true position.
- [ ] The three knocks sound in 1.4, 2.5, C1.4 (MAP-6), 6.7 and at the end, and as sound event 1 of C9.
- [ ] The Guest's own voice is heard once.
- [ ] Frights as in `creatures/frights.js`. No music as a score, only the low hum. No gasp from Daniel.
- [ ] Nothing in the game says which Daniel is the real one.
- [ ] 60 FPS on the owner's laptop on every floor.
- [ ] "Continue" works everywhere, and so does the double-click version.
- [ ] Every asset cost $0 and is listed in `ASSET_CREDITS.md`.

---

## G6. Adding new material

| New | Put it in | Then |
|---|---|---|
| Scene | Its chapter in part E | Letter after the neighbour: 3.4a. Never renumber |
| Line for free use | D8 or E11 | Check the budget in D3.4 |
| Room | B2 | Give it the five points of C3.2 |
| Mechanic | Part C | Name it in a phase in G2 |
| Document, sign | E12, or its scene | – |
| Answer to Q1–Q4 | A4.1, marked "Decided" | Change every place its row lists |

Keep the owner's Russian text word for word in a quote block and tag everything added. **Newer text of the owner wins.** A replaced passage moves to part H, it isn't deleted.

| Date | Change |
|---|---|
| 23 Dec 2026 | First version, from the first concept |
| 23 Dec 2026 | Second version: new opening, exploration concept, complete script, new team, twelve floors, phases in the owner's order. Earlier inventions (the fourth man Fraser, Reid as electrician, death with checkpoints, chapter numbering S00 to S28) are gone |
| 24 Dec 2026 | The owner's wishes: menu, guide and settings on black with few words; a noise meter and a drawn body top left (C6.2, F1.7). His second list: finer picture, more fear, Sara apart (B5, C9, F1.2; all of it in `docs/decisions.md`). 25 Dec, his third list: it comes when looked at, black dark, notes only after something happened, Sara not in 412 (A2, C1.3, C5, D3.2, D5 to D7). Then: shorter drive, his second delivery of sounds, the Maid, many more noises (0.1, C9, D5). Then: it sometimes vanishes, attacks twice as fast, wounds that show, light through doors, dark rooms, four new frights (A2, C6.2, C9, D3.2, F1.2) Then: the map names nothing, wounds by body part in four states, dressings by choice, noise brings it, ceilings that bend, the drive can't be skipped (C1.3, C4, C6, C7, C9, D4.2) Then: scares rarer, 240 s of peace after each and no second one in the same room for five minutes (C9) Then: every thing of the story tried by hand, `tools/tests/items.test.mjs` Then: scares a quarter as often (in two steps), noises three times as often, and it leaves when he keeps quiet under it (C7, C9) |

---

# PART H. ARCHIVE

Kept word for word, so nothing the owner wrote is lost. **Don't build from here** unless part E or phase 10 points to it.

- **PLACED:** used in part E, at the place named.
- **REPLACED:** the extended script has a newer version of the same scene.
- **SPARE:** good lines the newer version doesn't have. Free to use if a scene feels thin, with the owner's agreement.

## H1. The first full script, scenes 1 to 21

### Prologue

> **ПРОЛОГ — ПРИБЫТИЕ**  

**Scene 1. PLACED** in 0.1, complete.

> **Сцена 1. Дорога к отелю**  
> Ночь. Сильный дождь. Машина едет по узкой дороге вдоль скал. Вдалеке виден старый комплекс.  
> **Эллиот:** — Ну и место вы выбрали.  
> **Томас:** — Ты видел фотографии. Знал, куда едешь.  
> **Эллиот:** — На фотографиях оно не выглядело настолько… мёртвым.  
> **Сара:** — Отель закрыт почти десять лет. Чего ты ожидал?  
> **Эллиот:** — Не знаю. Заброшенное здание. Разбитые окна. Плесень. А не целый подземный город.  
> **Даниэль:** — По документам большая часть комплекса находится под скалой. Снаружи мы видим только административную часть.  
> **Томас:** — Наша задача простая. Проверить состояние инженерных систем, составить технический отчёт и подготовить объект к демонтажу.  
> **Сара:** — И выяснить, почему предыдущая группа обследования не закончила работу.  
> Пауза.  
> **Эллиот:** — А вот это в документах звучало гораздо менее интересно.  
> **Томас:** — Они покинули объект. Не драматизируй.  
> **Сара:** — Трое из пяти не вернулись.  
> **Томас:** — Мы не знаем, что произошло.  
> Машина останавливается перед главным входом.  
> **Эллиот:** — Ребята…  
> **Даниэль:** — Что?  
> **Эллиот:** — У нас там свет.  
> Главные двери отеля освещены изнутри.  

**Scene 2. REPLACED** by 0.3. Its staging (the smile, the look upward) is kept there.

> **Сцена 2. Ресепшен**  
> Команда входит в просторное лобби. Свет включён. На стойке свежие цветы. На полу нет пыли. За стойкой стоит регистратор в старой униформе.  
> **Регистратор:** — Добрый вечер.  
> Все останавливаются.  
> **Томас:** — Добрый вечер. Мы из технической группы. Вас должны были предупредить.  
> **Регистратор:** — Разумеется.  
> Он достаёт книгу регистрации.  
> **Регистратор:** — Четыре гостя?  
> **Томас:** — Нет. Мы здесь не для проживания.  
> **Регистратор:** — Конечно.  
> Регистратор улыбается.  
> **Регистратор:** — Ваш номер уже подготовлен.  
> **Даниэль:** — Какой номер?  
> **Регистратор:** — Семьсот тринадцать.  
> **Сара:** — Здесь вообще есть седьмой этаж?  
> Регистратор медленно поворачивает голову к ней.  
> **Регистратор:** — Для вас — есть.  
> Долгая пауза.  
> **Томас:** — Нам нужен доступ к техническому сектору.  
> **Регистратор:** — Лифты находятся справа. Пожалуйста, не пользуйтесь служебным лифтом после полуночи.  
> **Эллиот:** — Почему?  
> **Регистратор:** — Он не всегда возвращается на тот же этаж.  
> Регистратор снова смотрит на потолок. Его улыбка исчезает.  
> **Регистратор, тихо:** — Вы опоздали.  
> **Даниэль:** — Простите?  
> **Регистратор:** — Ничего. Приятного проживания.  
> Когда команда отворачивается, регистратор уже не стоит за стойкой.  

**Scene 3.** Three parts **PLACED** in 0.5. The rest **REPLACED** by 0.4, 0.5 and 1.1.

> **Сцена 3. Первое исследование**  
> Игрок получает техническую схему отеля.  
> **Эллиот по рации:** — Проверка связи. Даниэль, слышишь?  
> **Даниэль:** — Слышу.  
> **Эллиот:** — Отлично. Я останусь возле стойки и проверю оборудование. Томас хочет осмотреть нижний технический уровень.  
> **Томас:** — Даниэль, возьми мультиметр. Нужно проверить распределительный щит.  
> **Сара:** — Я с тобой.  
> Они подходят к лифту.  
> **Сара:** — Ты заметил, что здесь нет пыли?  
> **Даниэль:** — Заметил.  
> **Сара:** — Отель закрыли в девяносто четвёртом.  
> **Даниэль:** — Возможно, кто-то поддерживал здание.  
> **Сара:** — Десять лет?  
> Двери лифта открываются.  
> **Голос из динамика:** — Добро пожаловать домой.  
> **Сара:** — Это ты слышал?  
> **Даниэль:** — Да.  
> **Голос из динамика:** — Добро пожаловать домой, Даниэль.  
> Пауза.  
> **Сара:** — Он назвал твоё имя.  

### Chapter 1

> **ГЛАВА 1 — РЕГИСТРАЦИЯ**  

**Scene 4. REPLACED** by 1.3 and 1.4. **SPARE:** «Пожалуйста… здесь темно», and Sara's «Это не Эллиот?».

> **Сцена 4. Первый исчезнувший**  
> На нижнем уровне команда обнаруживает включённый компьютер и документы.  
> **Томас по рации:** — Даниэль, нашёл что-нибудь?  
> **Даниэль:** — Старый журнал обслуживания. Здесь есть записи за девяносто четвёртый год.  
> **Сара:** — Посмотри на последнюю страницу.  
> В журнале написано:  
> 14 октября 1994 года.  
> Сотрудники снова жалуются на звуки в вентиляции.  
> Руководство запрещает проверять шахту B-12.  
> Ночью из номера 713 поступил звонок.  
> Номер 713 не существует.  
> **Даниэль:** — Томас, у тебя есть информация о номере 713?  
> **Томас:** — Нет. Проверь архив.  
> Внезапно рация начинает шипеть.  
> **Неизвестный голос:** — Томас… Томас, ты меня слышишь?  
> **Томас:** — Кто это?  
> **Неизвестный голос:** — Я здесь. Помоги мне.  
> **Сара:** — Это не Эллиот?  
> **Даниэль:** — Нет.  
> **Неизвестный голос:** — Пожалуйста… здесь темно.  
> Слышится звук трёх ударов.  
> **Неизвестный голос:** — Не открывай дверь.  
> Связь обрывается.  

**Scene 5. REPLACED** by 1.5 and 1.6. **SPARE:** «Он здесь тоже есть».

> **Сцена 5. Комната персонала**  
> Игрок находит комнату отдыха. На столе стоит чашка с ещё тёплым кофе.  
> **Сара:** — Даниэль…  
> **Даниэль:** — Что?  
> **Сара:** — Посмотри на это.  
> На стене висит фотография сотрудников отеля. На заднем плане виден высокий силуэт.  
> **Сара:** — Он здесь тоже есть.  
> **Даниэль:** — Кто?  
> **Сара:** — Не знаю. Но посмотри на его руки.  
> На фотографии у фигуры слишком длинные конечности.  
> **Сара:** — Это не человек.  
> Из соседней комнаты слышится голос Эллиота.  
> **Голос Эллиота:** — Даниэль? Сара? Вы там?  
> **Сара:** — Эллиот?  
> **Даниэль:** — Подожди. Он должен быть на ресепшене.  
> **Голос Эллиота:** — Ребята, я нашёл кое-что. Идите сюда.  
> Слышится характерный щелчок суставов над потолком.  
> **Сара, шёпотом:** — Не отвечай.  

### Chapter 2

> **ГЛАВА 2 — НОМЕРА**  

**Scene 6. REPLACED** by 2.1 and 2.2. The breakfast announcement is **PLACED** in 2.1.

> **Сцена 6. Жилой сектор**  
> Коридор с десятками одинаковых дверей. На стенах старые таблички. Игрок слышит телевизор за одной из дверей.  
> **Телевизор:** — …и напоминаем нашим гостям, что время завтрака заканчивается в десять часов…  
> Даниэль открывает дверь.  
> В комнате включён телевизор. На экране — пустой коридор отеля. Камера показывает тот же коридор, но с другой стороны.  
> **Сара по рации:** — Даниэль, ты где?  
> **Даниэль:** — В номере 306.  
> **Сара:** — Я только что прошла мимо него.  
> **Даниэль:** — И?  
> **Сара:** — Он был закрыт. Но я слышала, как кто-то внутри разговаривает.  
> Телевизор начинает показывать комнату, в которой стоит Даниэль.  
> **Телевизор, голос Даниэля:** — Сара, я здесь.  
> Даниэль смотрит на экран.  
> **Телевизор, голос Даниэля:** — Сара, открой дверь.  

**Scene 7. REPLACED** by 2.3. The voice behind the player is **PLACED** there as a return visit.

> **Сцена 7. Человек на кровати**  
> Игрок входит в номер. На кровати лежит человек под одеялом.  
> **Даниэль:** — Эй. Вы меня слышите?  
> Человек не отвечает.  
> **Даниэль:** — Мы из технической группы. Нам нужна помощь.  
> Тихий голос из-под одеяла:  
> **Человек:** — Вы не должны были приходить.  
> **Даниэль:** — Кто вы?  
> **Человек:** — Он услышал вас.  
> **Даниэль:** — Кто?  
> **Человек:** — Тот, кто живёт здесь.  
> Одеяло медленно опускается. Под ним никого нет.  
> В углу комнаты слышится дыхание.  
> **Голос за спиной:** — Вы не должны были приходить.  
> Игрок оборачивается. Комната пуста.  

**Scene 8. REPLACED** by 1.7 and 2.4.

> **Сцена 8. Первое появление Постояльца**  
> Игрок проходит через длинный коридор. В конце коридора стоит высокая фигура.  
> **Даниэль:** — Сара?  
> Фигура не двигается.  
> **Сара по рации:** — Я здесь. Что случилось?  
> **Даниэль:** — Передо мной кто-то стоит.  
> **Сара:** — Человек?  
> **Даниэль:** — Не думаю.  
> Фигура медленно поднимает голову.  
> Слышен звук: КЛАК.  
> Она резко перемещается за дверной проём.  
> **Сара:** — Даниэль, уходи оттуда.  
> **Даниэль:** — Я его видел.  
> **Сара:** — Кого?  
> **Даниэль:** — Не знаю.  
> С потолка слышится тихое царапанье.  
> **Голос Сары из вентиляции:** — Даниэль…  
> **Настоящая Сара по рации:** — Даниэль, не отвечай ему.  
> Вентиляция замолкает.  
> **Голос Сары из вентиляции:** — Я знаю, что ты слышишь меня.  

**Scene 9. REPLACED** by 2.5.

> **Сцена 9. Номер 713**  
> Игрок находит дверь с табличкой 713. Она отличается от остальных.  
> **Даниэль по рации:** — Томас, я нашёл номер 713.  
> **Томас:** — Такого номера нет на плане.  
> **Даниэль:** — Я прямо перед дверью.  
> **Томас:** — Не открывай.  
> **Даниэль:** — Почему?  
> **Томас:** — Потому что в старых документах есть указание не входить туда.  
> Из-за двери раздаётся голос Даниэля.  
> **Голос Даниэля:** — Томас, открой мне.  
> **Даниэль:** — Это не я.  
> **Голос Даниэля:** — Томас, пожалуйста.  
> Тишина.  
> **Голос Даниэля, очень тихо:** — Я уже внутри.  

### Chapter 3

> **ГЛАВА 3 — ОБСЛУЖИВАНИЕ**  

**Scene 10. REPLACED** by 3.2 and 3.5. **SPARE:** «Он исчез не с изображения».

> **Сцена 10. Технический сектор**  
> Даниэль восстанавливает электричество. Вентиляция запускается.  
> **Эллиот по рации:** — Отлично. Электричество вернулось.  
> **Даниэль:** — Что с камерами?  
> **Эллиот:** — Некоторые работают. Но изображение странное.  
> **Даниэль:** — В каком смысле?  
> **Эллиот:** — На камере в коридоре 4B кто-то стоит.  
> **Даниэль:** — Человек?  
> **Эллиот:** — Не знаю. Он смотрит прямо в камеру.  
> Пауза.  
> **Эллиот:** — Даниэль… он исчез.  
> **Даниэль:** — Хорошо.  
> **Эллиот:** — Нет. Ты не понял. Он исчез не с изображения.  
> **Даниэль:** — А что?  
> **Эллиот:** — Камера теперь показывает комнату, в которой нахожусь я.  

**Scene 11. REPLACED** by 3.3. The dropped metal object stays as an accident there. **SPARE:** the shout «БЕГИ!».

> **Сцена 11. Слушатель**  
> В узком техническом коридоре слышится чужое дыхание.  
> **Даниэль:** — Сара, ты слышишь?  
> **Сара:** — Что именно?  
> Дыхание повторяется. На этот раз ближе.  
> **Сара:** — Не двигайся.  
> Существо начинает издавать тихие звуки, похожие на дыхание Даниэля.  
> **Сара:** — Оно тебя слышит.  
> **Даниэль:** — Что это?  
> **Сара:** — Не знаю. Но оно реагирует на шум.  
> Игрок роняет металлический предмет.  
> Из темноты раздаётся резкий крик. Затем быстрые шаги.  
> **Голос Сары:** — БЕГИ!  
> После короткого столкновения существо исчезает.  
> **Сара:** — Даниэль? Ответь.  
> **Даниэль:** — Я жив.  
> **Сара:** — Хорошо. Не издавай больше ни звука.  

**Scene 12.** The report is **PLACED** in 3.4 as document 4. The recording is **REPLACED** by the one in 3.4. **SPARE:** «Доктор, вы можете выйти?» and what follows.

> **Сцена 12. Архив**  
> Игрок обнаруживает старые медицинские и технические записи.  
> Документ:  
> Внутренний отчёт.  
> Объект впервые обнаружен в естественной полости под скалой.  
> Первоначально предполагалось, что это неизвестный вид животного.  
> Однако объект демонстрирует способность воспроизводить человеческую речь.  
> Он не просто повторяет звуки. Он изучает их.  
> Аудиозапись исследователя:  
> **Исследователь:** — Мы думали, что он копирует голоса.  
> Пауза.  
> **Исследователь:** — Но он не копирует.  
> Слышится стук.  
> **Исследователь:** — Он запоминает людей.  
> Слышится голос другого человека.  
> **Голос:** — Доктор, вы можете выйти?  
> **Исследователь:** — Нет. Он сейчас в коридоре.  
> **Голос:** — Я здесь один.  
> **Исследователь:** — Нет. Ты не один.  
> Запись заканчивается.  

### Chapter 4

> **ГЛАВА 4 — БАССЕЙН**  

**Scene 13. PLACED** in 4.5 as its prelude.

> **Сцена 13. Затопленный уровень**  
> Игрок спускается в бассейн. Вода покрывает большую часть помещения. Из динамиков тихо играет старая музыка.  
> **Эллиот по рации:** — Ты сейчас в бассейне?  
> **Даниэль:** — Да.  
> **Эллиот:** — Странно. Я вижу тебя на камере.  
> **Даниэль:** — И?  
> **Эллиот:** — Ты не один.  
> **Даниэль:** — Где?  
> **Эллиот:** — Позади тебя.  
> Даниэль оборачивается. Никого нет.  
> **Эллиот:** — На камере она всё ещё там.  
> В воде появляется отражение высокой фигуры.  
> **Сара по рации:** — Даниэль, не смотри на воду.  
> **Даниэль:** — Почему?  
> **Сара:** — Потому что отражение показывает не то же самое, что находится перед тобой.  
> Слышится тихое женское напевание.  

**Scene 14. REPLACED** by 4.3. The song and the being in the reflection are **PLACED** there. **SPARE:** «Он всегда прячется».

> **Сцена 14. Мать**  
> В глубине бассейна стоит высокая женщина с мокрыми волосами.  
> **Даниэль:** — Кто вы?  
> Женщина не отвечает.  
> **Женщина тихо напевает:** — Спи, малыш… спи…  
> **Даниэль:** — Вам нужна помощь?  
> Она медленно поворачивает голову.  
> **Мать:** — Ты видел моего ребёнка?  
> **Даниэль:** — Нет.  
> **Мать:** — Он потерялся.  
> **Даниэль:** — Здесь никого нет.  
> В отражении воды за спиной Даниэля стоит другое существо.  
> **Мать:** — Он всегда прячется.  
> Женщина исчезает под водой.  
> Через несколько секунд из воды доносится детский плач.  

**Scene 15. PLACED** as 4.4a, complete.

> **Сцена 15. Комната наблюдения**  
> На стене висит фотография старого бассейна. На обороте написано:  
> Не позволяйте ей петь после выключения света.  
> Если она спросит о ребёнке — не отвечайте.  
> Даниэль включает аудиозапись.  
> **Сотрудник:** — Она появляется только в воде. Мы пытались осушить бассейн, но вода возвращается.  
> **Другой голос:** — А ребёнок?  
> **Сотрудник:** — Какой ребёнок?  
> **Другой голос:** — Тот, которого она ищет.  
> **Сотрудник:** — Там никогда не было ребёнка.  
> Слышится женское напевание.  
> **Сотрудник:** — Господи… она опять здесь.  

### Chapter 5

> **ГЛАВА 5 — СЛУЖЕБНЫЕ ПОМЕЩЕНИЯ**  

**Scene 16. REPLACED** by 5.1. The torn strip and the last page are **PLACED** there.

> **Сцена 16. Старый кабинет управляющего**  
> Игрок обнаруживает дневник владельца отеля.  
> Запись управляющего:  
> 3 июня 1971 года.  
> Мы завершили строительство новых номеров.  
> Гости довольны. Персонал жалуется на странные звуки в стенах.  
> 18 августа 1973 года.  
> Оно научилось говорить.  
> 4 февраля 1975 года.  
> Оно больше не нуждается в пище, как мы предполагали.  
> 12 сентября 1980 года.  
> Оно просит новые комнаты.  
> 6 ноября 1987 года.  
> Я больше не уверен, что именно мы построили вокруг него отель.  
> 14 октября 1994 года.  
> Оно знает моё имя.  
> В конце страницы написано:  
> Если вы читаете это, не пытайтесь найти выход.  
> Выход — это то, что оно вам показывает.  

**Scene 17. REPLACED** by 5.2. **SPARE:** «Я видел людей, которые сошли с ума» and «Тогда объясни мне, кто говорит моим голосом».

> **Сцена 17. Разговор с Томасом**  
> **Даниэль по рации:** — Томас, я нашёл дневник управляющего.  
> **Томас:** — Что там?  
> **Даниэль:** — Отель построили вокруг чего-то.  
> **Томас:** — Чего-то?  
> **Даниэль:** — Существа. Оно было здесь до строительства.  
> **Томас:** — Это бред.  
> **Даниэль:** — Томас, ты видел то же, что и я.  
> **Томас:** — Я видел людей, которые сошли с ума.  
> **Даниэль:** — Тогда объясни мне, кто говорит моим голосом.  
> Пауза.  
> **Томас:** — Даниэль… я должен тебе кое-что сказать.  
> **Даниэль:** — Что?  
> **Томас:** — Я уже был здесь.  
> **Даниэль:** — Когда?  
> **Томас:** — В девяносто четвёртом.  
> **Даниэль:** — Ты говорил, что никогда не был в Беллмонте.  
> **Томас:** — Я знаю.  
> Связь обрывается.  

### Chapter 6

> **ГЛАВА 6 — НУЛЕВОЙ ЭТАЖ**  

**Scene 18.** The lift's question is **PLACED** in 6.2, the radio call in 6.3. The rest **REPLACED**.

> **Сцена 18. Несуществующий уровень**  
> Игрок обнаруживает лифт, которого нет на схеме. На панели появляется кнопка 0.  
> **Голос лифта:** — Пожалуйста, выберите этаж.  
> Даниэль нажимает 0.  
> **Голос лифта:** — Ваш номер уже подготовлен.  
> Двери открываются.  
> За ними — бесконечный коридор с сотнями дверей.  
> **Даниэль по рации:** — Эллиот? Ты слышишь?  
> **Голос Эллиота:** — Да. Где ты?  
> **Даниэль:** — На нулевом этаже.  
> **Эллиот:** — Даниэль… такого этажа нет.  
> **Даниэль:** — Я стою на нём.  
> **Эллиот:** — Нет. Ты стоишь в лифте. Я смотрю на камеры.  
> Двери лифта медленно закрываются сами.  

**Scene 19. REPLACED** by 6.4 and 6.5. **SPARE:** «Они все сначала так говорят».

> **Сцена 19. Комнаты со спящими людьми**  
> За дверями находятся комнаты, в которых спят люди. Все выглядят так, словно остановились во времени.  
> На одной кровати лежит человек, похожий на Даниэля.  
> **Даниэль:** — Нет…  
> Он подходит ближе.  
> Двойник открывает глаза.  
> **Двойник:** — Ты опоздал.  
> **Даниэль:** — Кто ты?  
> **Двойник:** — Ты.  
> **Даниэль:** — Это невозможно.  
> **Двойник:** — Ты уже был здесь.  
> **Даниэль:** — Я никогда не был здесь.  
> **Двойник:** — Ты просто не помнишь.  
> Двойник садится.  
> **Двойник:** — Они все сначала так говорят.  

**Scene 20. REPLACED** by 6.6 and 7.1a. **SPARE:** «Ты ведь рад меня видеть?» and the real Sara's shout.

> **Сцена 20. Сара в лифте**  
> Даниэль входит в лифт. Там стоит Сара.  
> **Сара:** — Наконец-то.  
> **Даниэль:** — Где ты была?  
> **Сара:** — Я искала тебя.  
> **Даниэль:** — Ты говорила, что не будешь спускаться сюда.  
> **Сара:** — Я передумала.  
> Сара улыбается.  
> **Сара:** — Нам пора домой.  
> Даниэль замечает отражение в металлической стене лифта.  
> В отражении Сара висит на потолке. Её конечности неестественно вытянуты.  
> **Даниэль:** — Сара…  
> **Сара:** — Да?  
> **Даниэль:** — Посмотри на меня.  
> Она медленно поворачивается.  
> **Сара:** — Я смотрю.  
> В отражении существо начинает двигаться по потолку.  
> **Сара:** — Ты ведь рад меня видеть?  
> Слышится голос настоящей Сары из рации.  
> **Настоящая Сара:** — ДАНИЭЛЬ! НЕ ОТКРЫВАЙ ДВЕРИ!  
> Свет гаснет.  
> Слышны три удара.  
> **Неизвестный голос:** — Благодарю за проживание.  
> Свет возвращается. Лифт пуст.  

### Finale

> **ФИНАЛ**  

**Scene 21. REPLACED** by 7.2 and 7.3. This is the second of the three endings (Q2).

> **Сцена 21. Последняя регистрация**  
> Даниэль стоит перед стойкой ресепшена. В помещении никого нет. На столе лежит книга регистрации.  
> Он открывает её.  
> **Гость: Daniel Morrow**  
> **Номер: 713**  
> **Дата прибытия: 14 октября 1994 года**  
> **Статус: Проживает**  
> **Даниэль:** — Нет…  
> На стойке включается старый телефон.  
> **Регистратор по телефону:** — Добрый вечер, мистер Морроу.  
> **Даниэль:** — Кто ты?  
> **Регистратор:** — Ваше пребывание подходит к концу.  
> **Даниэль:** — Я хочу выйти.  
> **Регистратор:** — Разумеется.  
> Пауза.  
> **Регистратор:** — Но вы ещё не оплатили проживание.  
> **Даниэль:** — Что вам нужно?  
> **Регистратор:** — Ничего особенного.  
> Слышится щелчок.  
> **Регистратор:** — Просто остаться.  
> На экране компьютера появляется надпись:  
> **CHECK-OUT COMPLETE**  
> **ROOM 713**  
> Камера медленно отдаляется от стойки.  
> Из-за спины Даниэля слышится знакомый звук суставов.  
> КЛАК.  
> КЛАК.  
> КЛАК.  
> Затем голос самого Даниэля:  
> **Голос:** — Следующий гость.  
> КОНЕЦ.  

---

## H2. First concept: parts that no longer hold

**Arrival by lift, without the drive. REPLACED** by 0.1 to 0.3.

> Они спускаются на лифте.  
> Двери открываются.  
> Внутри горит свет.  
> На стойке регистрации лежат свежие цветы.  
> А за стойкой стоит сотрудник.  
> Он улыбается.  
> «Добрый вечер. Вы опоздали. Ваш номер уже подготовлен».  
> Даниэль спрашивает, кто он.  
> Сотрудник не отвечает.  
> Только медленно поднимает голову.  
> Смотрит на потолок.  
> И перестаёт улыбаться.  

**Chapter I. REPLACED** by the Prologue, Chapter 1 and 3.6. The radio on the floor is **PLACED** in E10.3.

> **7. Сюжет и главы**  
>
> **Глава I. Регистрация**  
> Даниэль прибывает вместе с командой.  
> Первые 20 минут — относительно спокойное исследование.  
> Игрок изучает отель, знакомится с командой, проверяет электричество.  
> В какой-то момент один из сотрудников уходит проверить генератор.  
> Он не возвращается.  
> Команда начинает искать его.  

**Chapter II. REPLACED** by Chapter 2. The man on the bed is **PLACED** in E10.2.

> **Глава II. Номера**  
> Команда разделяется.  
> Даниэль исследует жилой сектор.  
> Здесь он впервые встречает Постояльца.  

**Chapter III, active hunting. REPLACED** by the updated concept (C5). The failed defences are **PLACED** in E10.5, the standing people in 5.3a.

> **Глава III. Обслуживание**  
> Игрок попадает в техническую часть.  
> Здесь узкие коридоры, низкие потолки, трубы, вентиляция.  
> Это наиболее напряжённая часть игры.  
> Постоялец начинает активно охотиться.  

**Chapter IV, outline. REPLACED** by Chapter 4 of the script. The dark water and its events are **PLACED** in E5. Total loss of electricity on that floor no longer holds: the speakers play.

> **Глава IV. Бассейн**  
> Игрок попадает в затопленную часть комплекса.  
> Здесь появляется Мать.  
> Уровень практически полностью лишён электричества.  
> Вода доходит до колен.  

> Но вода создаёт дополнительные проблемы.  

**Final scene, frame. REPLACED** by 6.2 and 7.3. The cavity is **PLACED** in 6.0, the lift with Sara in 7.1a.

> **11. Финальная сцена**  

> Он запускает аварийную систему лифта.  
> Двери открываются.  
> Внутри никого.  
> Он входит.  
> Нажимает кнопку первого этажа.  

> Лифт продолжает подниматься.  
> На экране появляется надпись:  
> **HOTEL BELLMONT**  
> **CHECK-OUT COMPLETE**  
> **ROOM 713**  
> THANK YOU FOR STAYING WITH US.
