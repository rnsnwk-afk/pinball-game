<a id="top"></a>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/pinball-game/"><picture>
    <source media="(max-width: 576px) and (prefers-color-scheme: light)" srcset="docs/look/compact-light.svg">
    <source media="(max-width: 576px)" srcset="docs/look/compact.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/look/cover-light.svg">
    <img src="docs/look/cover.svg" alt="Комета. Пинбол в космосе" width="100%">
  </picture></a>
</p>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/pinball-game/"><img src="docs/look/play.svg" alt="Играть" height="42"></a> &nbsp;
  <a href="#start"><img src="docs/look/start.svg" alt="Запуск" height="42"></a> &nbsp;
  <a href="#more"><img src="docs/look/all.svg" alt="Другие игры" height="42"></a>
</p>

<p align="center"><strong>Пинбол в космосе с честной физикой шара.</strong></p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/pinball-game/actions/workflows/tests.yml"><img src="https://github.com/rnsnwk-afk/pinball-game/actions/workflows/tests.yml/badge.svg" alt="Тесты"></a>
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Canvas-ff3d8b?logo=html5&logoColor=white" alt="Canvas">
  <img src="https://img.shields.io/badge/%D0%B1%D0%B5%D0%B7_%D0%B1%D0%B8%D0%B1%D0%BB%D0%B8%D0%BE%D1%82%D0%B5%D0%BA-2ea44f" alt="Без библиотек">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-lightgrey" alt="MIT"></a>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: light)" srcset="docs/look/flow-light.svg"><img src="docs/look/flow.svg" alt="Запусти шар → Лови лапками → Выполни задания" width="100%"></picture>
</p>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/pinball-game/"><picture>
    <source media="(max-width: 576px)" srcset="docs/demo-phone.webp">
    <img src="docs/demo.webp" alt="Комета: шар летает между грибами и мишенями" width="100%">
  </picture></a>
</p>

## <a><img src="docs/look/what.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Что умеет

- **Пять заданий подряд:** мишени, огни, портал и другие. За полный круг растёт множитель.
- **Три шара сразу** в особом режиме.
- **Физика 480 раз в секунду.** Шар не проскакивает сквозь лапки даже на полной скорости.
- **Касание слева и справа** двигает лапки.

Рекорды и достижения хранятся в браузере.

## <a><img src="docs/look/keys.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Управление

| Действие | На телефоне | На компьютере |
|---|---|---|
| Запустить шар | держать и отпустить | пробел |
| Левая лапка | левая половина экрана | ← |
| Правая лапка | правая половина экрана | → |
| Пауза | кнопка сверху | Esc |

## <a><img src="docs/look/how.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Как устроено

Обычные HTML, CSS и JavaScript, без сборки и библиотек. Вся графика и звуки созданы кодом.

| Файл | Что внутри |
|---|---|
| `table.js` | стол, физика, задания |
| `draw.js` | рисование стола |
| `app.js` | экран и управление |
| `play.js` | общее для игр: кадры, искры, экраны, клавиши |
| `sound.js` | звуки |
| `kit.js` | мелочи: значки, сохранение |
| `rng.js` | случайные числа по зерну |

<a id="start"></a>

## <a><img src="docs/look/run.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Запуск

<p align="center"><picture><source media="(prefers-color-scheme: light)" srcset="docs/look/terminal-light.svg"><img src="docs/look/terminal.svg" alt="Склонировать и запустить" width="100%"></picture></p>

```bash
git clone https://github.com/rnsnwk-afk/pinball-game.git
cd pinball-game
python3 -m http.server 8000   # открыть http://localhost:8000
```

## <a><img src="docs/look/test.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Тесты

```bash
node --test   # нужен Node.js 20 или новее
```

Правила игры лежат отдельно от экрана, поэтому проверяются без браузера.

<p align="center"><img src="docs/look/line.svg" alt="" width="100%"></p>

<details>

<summary><strong>Статистика проекта</strong></summary>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/pinball-game/commits/main"><img src="https://img.shields.io/github/last-commit/rnsnwk-afk/pinball-game?style=flat&amp;color=d74b94" alt="Последний коммит"></a>
  <a href="https://github.com/rnsnwk-afk/pinball-game/stargazers"><img src="https://img.shields.io/github/stars/rnsnwk-afk/pinball-game?style=flat&amp;color=d74b94" alt="Звёзды"></a>
  <a href="https://github.com/rnsnwk-afk/pinball-game/forks"><img src="https://img.shields.io/github/forks/rnsnwk-afk/pinball-game?style=flat&amp;color=d74b94" alt="Форки"></a>
  <a href="https://github.com/rnsnwk-afk/pinball-game/issues"><img src="https://img.shields.io/github/issues/rnsnwk-afk/pinball-game?style=flat&amp;color=d74b94" alt="Открытые задачи"></a>
  <a href="https://github.com/rnsnwk-afk/pinball-game/"><img src="https://img.shields.io/github/repo-size/rnsnwk-afk/pinball-game?style=flat&amp;color=d74b94" alt="Размер репозитория"></a>
</p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/pinball-game/graphs/contributors"><picture><source media="(prefers-color-scheme: light)" srcset="docs/showcase/chart-light.svg"><img src="docs/showcase/chart.svg" alt="Языки и коммиты проекта" width="100%"></picture></a>
</p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/pinball-game/commits/main/"><picture><source media="(prefers-color-scheme: light)" srcset="docs/showcase/events-light.svg"><img src="docs/showcase/events.svg" alt="Коммиты за 30 дней" width="100%"></picture></a>
</p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/pinball-game/commits/main/"><picture><source media="(prefers-color-scheme: light)" srcset="docs/showcase/grid-light.svg"><img src="docs/showcase/grid.svg" alt="Календарь коммитов" width="100%"></picture></a>
</p>

<p align="center">
  <sub>Графики на 23.12.2026 · <a href="docs/showcase/">Галерея оформления</a></sub>
</p>

</details>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/rnsnwk-afk/?category=games#catalog">Большие игры</a> &nbsp;·&nbsp; <a href="https://github.com/rnsnwk-afk/pinball-game/discussions">Обсуждения</a> &nbsp;·&nbsp; <a href="https://github.com/rnsnwk-afk/pinball-game/releases/tag/showcase-2026.12">Скачать оформление</a>
</p>

<a id="more"></a>

<h3 align="center">Другие игры</h3>

<p align="center"><a href="https://rnsnwk-afk.github.io/platformer-game/"><img src="docs/look/tile-platformer-game.svg" width="112" alt="Лисёнок"></a> <a href="https://rnsnwk-afk.github.io/racing-game/"><img src="docs/look/tile-racing-game.svg" width="112" alt="Закат"></a> <a href="https://rnsnwk-afk.github.io/tower-defense-game/"><img src="docs/look/tile-tower-defense-game.svg" width="112" alt="Грядка"></a> <a href="https://rnsnwk-afk.github.io/space-shooter-game/"><img src="docs/look/tile-space-shooter-game.svg" width="112" alt="Рейд"></a> <a href="https://rnsnwk-afk.github.io/billiards-game/"><img src="docs/look/tile-billiards-game.svg" width="112" alt="Сукно"></a> <a href="https://rnsnwk-afk.github.io/chess-game/"><img src="docs/look/tile-chess-game.svg" width="112" alt="Ферзь"></a> <a href="https://rnsnwk-afk.github.io/page-404-game/"><img src="docs/look/tile-page-404-game.svg" width="112" alt="404"></a></p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk">Все проекты</a> · <a href="https://github.com/rnsnwk-afk/pinball-game/issues">Сообщить об ошибке</a> · <a href="LICENSE">Лицензия MIT</a>
</p>

<p align="center"><a href="#top"><picture><source media="(prefers-color-scheme: light)" srcset="docs/look/footer-light.svg"><img src="docs/look/footer.svg" alt="Наверх" width="100%"></picture></a></p>
