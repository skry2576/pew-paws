# Откуда взялись идеи

## Миры и классы

Для каждой из пяти коллекций созданы двадцать предметов со своими названиями, легендами и игровыми эффектами. В справочнике героя можно прочитать предание. Упоминания описывают источники вдохновения. Игровые свойства — авторская интерпретация.

- Луна. [Сказки в собрании Афанасьева](https://ru.wikisource.org/wiki/Народные_русские_сказки_(Афанасьев)) и образы огня, зверей и волшебных предметов.
- Неон. [Сказки братьев Гримм](https://sites.pitt.edu/~dash/grimmtales.html) и [легенда о крысолове из Гамельна](https://www.hameln.de/en/thepiedpiper/thepiedpiper/brothers-grimm).
- Ёкодзуна. [Сборник японских сказок Яэ Тэодоры Одзаки](https://www.gutenberg.org/ebooks/4018) и мотивы ёкаев.
- Левиафан. [Гидротермальные источники](https://oceanservice.noaa.gov/facts/vents.html), [гидролокаторы](https://oceanservice.noaa.gov/facts/sonar.html) и [подводные буи](https://argo.ucsd.edu/how-do-floats-work/).
- Адмирал. Американские небылицы лесорубов, [хайдбихайнд](https://www.lib.lumberwoods.org/fc/hidebehind.html) и [ходэг](https://www.mobile.lumberwoods.org/lib/fclw/hodag.html).

## Механики и оформление

[Idle Slayer](https://store.steampowered.com/app/1353300/Idle_Slayer/) и [обсуждение перерождения](https://steamcommunity.com/app/1353300/discussions/0/5704366794249610751/) подсказали идею постоянной части развития. В Pew Paws обмениваются только законченные ветки общих улучшений. Оружие, стили и облики сохраняются.

У [дерева пассивных умений Path of Exile](https://www.pathofexile.com/passive-skill-tree) взята идея связанных узлов. В Pew Paws у каждой школы своя небольшая схема для телефона. Два следующих шага открываются по мере развития. У первого оружия появляются две постоянные специализации, а классовый стиль можно сменить перед следующим забегом.

Вернуть героя в строй или заранее защитить от смертельного удара помогают разные механизмы. Для сравнения использованы [Risk of Rain](https://riskofrain.wiki.gg/wiki/Dio%27s_Best_Friend), [Risk of Rain 2](https://riskofrain2.wiki.gg/wiki/Power_Elixir) и [Risk of Rain Returns](https://riskofrainreturns.wiki.gg/wiki/Category%3ARare_Items). Карточки боссов [Ancient Wisp](https://riskofrainreturns.wiki.gg/wiki/Ancient_Wisp) и [Wandering Vagrant](https://riskofrainreturns.wiki.gg/wiki/Wandering_Vagrant) послужили примерами разных силуэтов и стадий атаки. Четыре босса Pew Paws, их пиксельные рисунки, замахи и зоны поражения созданы для этой игры.

При проектировании использовались открытые рекомендации по [пиксельной графике](https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/pixel-game/SKILL.md), [балансу](https://github.com/Yuki001/game-dev-skills/blob/main/skills/game-balance-analysis/SKILL.md), [интерфейсу](https://github.com/ProkStudio/skills/blob/main/skills/game/2d/game-ui-and-hud/SKILL.md) и [игровому звуку](https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/build-game-audio-feedback/SKILL.md). Сторонние инструменты из этих репозиториев в игру не встроены.

Для обновления 2.2 изучены примеры [пиксельных эффектов](https://github.com/patch-gg/pixelfx/blob/main/skills/pixelfx/SKILL.md) и [покадровой анимации](https://github.com/ProkStudio/skills/blob/main/skills/game/2d/sprite-animation/SKILL.md). Искры, огонь, ледяные кристаллы и механизмы Левиафана нарисованы для Pew Paws.

## Арена и управление

[Рекомендации по доступности](https://github.com/roohe/agentic-super-skills/blob/master/skills_library/game-accessibility-specialist/SKILL.md) использовались как ориентир при выборе размера кнопок и раздельных настроек эффектов. Для расчёта размера карты пригодился подход [Level Design](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/level-design/SKILL.md) с измерением маршрута временем движения. Арена, её объекты и формулы созданы для Pew Paws.

При сравнении бездействия и активной игры пригодился подход из [Evaluating Gameplay Balance](https://github.com/abagames/agentic-gamedev-skills/blob/main/.agents/skills/evaluating-gameplay-balance/SKILL.md). В [сценарии Левиафана](test/engineerStages.cjs) обе стратегии начинают волну с одного состояния игры.
