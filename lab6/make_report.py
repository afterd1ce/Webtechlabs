# -*- coding: utf-8 -*-
"""Генерация отчёта ЛР06 в формате DOCX (стиль как у ЛР05)."""
import os
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, "screenshots")

doc = Document()
st = doc.styles["Normal"]
st.font.name = "Times New Roman"
st.font.size = Pt(14)
st.element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
for s in doc.sections:
    s.left_margin, s.right_margin = Cm(3), Cm(1.5)
    s.top_margin, s.bottom_margin = Cm(2), Cm(2)


def p(text="", bold=False, align="left", size=14, italic=False, space_after=6):
    par = doc.add_paragraph()
    par.alignment = {"left": WD_ALIGN_PARAGRAPH.LEFT, "center": WD_ALIGN_PARAGRAPH.CENTER,
                     "right": WD_ALIGN_PARAGRAPH.RIGHT, "just": WD_ALIGN_PARAGRAPH.JUSTIFY}[align]
    par.paragraph_format.space_after = Pt(space_after)
    r = par.add_run(text)
    r.bold, r.italic = bold, italic
    r.font.size = Pt(size)
    return par


def h(text):
    par = p(text, bold=True, space_after=10)
    par.paragraph_format.space_before = Pt(12)
    return par


def code_block(code):
    for line in code.rstrip().splitlines():
        par = doc.add_paragraph()
        par.paragraph_format.space_after = Pt(0)
        par.paragraph_format.left_indent = Cm(0.75)
        r = par.add_run(line if line else " ")
        r.font.name = "Consolas"
        r.font.size = Pt(10)
        r.element.rPr.rFonts.set(qn("w:eastAsia"), "Consolas")
        # shading
        shd = OxmlElement("w:shd")
        shd.set(qn("w:val"), "clear"); shd.set(qn("w:fill"), "F2F2F2")
        par._p.get_or_add_pPr().append(shd)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)


def add_table(headers, rows, widths=None):
    t = doc.add_table(rows=1 + len(rows), cols=len(headers))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for j, htxt in enumerate(headers):
        c = t.rows[0].cells[j]
        c.text = ""
        r = c.paragraphs[0].add_run(htxt); r.bold = True; r.font.size = Pt(12)
    for i, row in enumerate(rows):
        for j, val in enumerate(row):
            c = t.rows[i + 1].cells[j]
            c.text = ""
            r = c.paragraphs[0].add_run(str(val)); r.font.size = Pt(12)
    if widths:
        for j, w in enumerate(widths):
            for row in t.rows:
                row.cells[j].width = Cm(w)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)


def read(rel):
    with open(os.path.join(HERE, rel), encoding="utf-8") as f:
        return f.read()


def shot(img, caption):
    path = os.path.join(SHOTS, img)
    par = doc.add_paragraph(); par.alignment = WD_ALIGN_PARAGRAPH.CENTER
    par.add_run().add_picture(path, width=Cm(15.5))
    cap = p(caption, italic=True, align="center", size=12, space_after=12)


# ---------- Титульный лист ----------
p("Министерство образования Республики Беларусь", align="center", space_after=2)
p("Учреждение образования «Брестский государственный технический университет»", align="center", space_after=2)
p("Кафедра информационных систем и автоматизации", align="center", space_after=120)
p("ОТЧЁТ", bold=True, align="center", size=18, space_after=2)
p("по лабораторной работе №6", bold=True, align="center", size=16, space_after=2)
p("По дисциплине: «Веб-технологии»", align="center", space_after=2)
p("Тема: «Базы данных и авторизация (SQLite + Prisma ORM + JWT)»", align="center", space_after=90)
p("Выполнил:", align="right", space_after=2)
p("Студент 4 курса, группы АС-66", align="right", space_after=2)
p("Лысюк Р. А.", align="right", space_after=30)
p("Проверил:", align="right", space_after=2)
p("Никитин С. К.", align="right", space_after=110)
p("Брест 2026", align="center")
doc.add_page_break()

# ---------- Цель ----------
h("Цель работы")
p("Реализовать серверное API с подключением реальной базы данных (SQLite через Prisma ORM), "
  "добавить регистрацию и аутентификацию пользователей по JWT, защитить маршруты и обеспечить "
  "строгую изоляцию данных (каждый пользователь видит и управляет только своими идеями).", align="just")

h("Ход выполнения работы")
h("1. Реализованные элементы")
p("В ходе работы базовый сервер из ЛР05 был полностью переработан:")
for line in [
    "База данных: подключена SQLite через Prisma ORM. Созданы модели User и Idea с отношением «один ко многим» (ownerId).",
    "Безопасность: пароли хэшируются с помощью bcryptjs (10 раундов) перед сохранением в БД; открытые пароли не хранятся и не возвращаются в ответах.",
    "Авторизация: реализована выдача и проверка JWT-токенов (jsonwebtoken, алгоритм HS256, срок жизни 1 час). Токен передаётся в заголовке Authorization: Bearer <token>.",
    "Изоляция данных: все CRUD-операции с идеями выполняются с условием ownerId = userId из расшифрованного токена. Чужая идея недоступна — возвращается 404, чтобы не раскрывать факт существования записи.",
    "Валидация: сохранена строгая валидация входных данных через zod (email/пароль при регистрации и входе, title/status/votes при создании и обновлении идеи) с ответом 422 и деталями ошибок.",
]:
    par = doc.add_paragraph(line, style="List Bullet")
    par.paragraph_format.space_after = Pt(4)
    for r in par.runs: r.font.size = Pt(14)

h("2. Таблица эндпоинтов")
add_table(
    ["Метод", "Путь", "Назначение", "Коды ответов"],
    [
        ["POST", "/api/auth/signup", "Регистрация нового пользователя", "201, 400, 422"],
        ["POST", "/api/auth/login", "Вход и получение JWT-токена", "200, 401, 422"],
        ["GET", "/api/ideas", "Список идей только текущего пользователя", "200, 401"],
        ["GET", "/api/ideas/:id", "Детальная информация об идее", "200, 401, 404"],
        ["POST", "/api/ideas", "Создание новой идеи", "201, 401, 422"],
        ["PATCH", "/api/ideas/:id", "Частичное обновление идеи", "200, 401, 404, 422"],
        ["DELETE", "/api/ideas/:id", "Удаление идеи", "204, 401, 404"],
    ],
    widths=[2.2, 4.6, 6.5, 3.4],
)

h("3. Структура проекта")
code_block(read_structure := """lab6/
├── package.json
├── .env / .env.example
├── prisma/
│   ├── schema.prisma
│   └── migrations/
└── src/
    ├── app.js
    ├── server.js
    ├── middleware/
    │   └── auth.js
    ├── routes/
    │   ├── auth.js
    │   └── ideas.js
    └── controllers/
        ├── auth.js
        └── ideas.js""")
p("Запуск: npm install, затем npx prisma migrate dev --name init, затем npm run dev "
  "(сервер на http://localhost:3000). Переменные окружения (PORT, DATABASE_URL, JWT_SECRET) "
  "задаются в файле .env.", align="just")

h("4. Листинг кода (ключевые модули)")
p("prisma/schema.prisma — схема базы данных:", bold=True)
code_block(read("prisma/schema.prisma"))
p("src/middleware/auth.js — проверка JWT-токена:", bold=True)
code_block(read("src/middleware/auth.js"))
p("src/controllers/auth.js — регистрация и вход (bcrypt + JWT):", bold=True)
code_block(read("src/controllers/auth.js"))
p("src/controllers/ideas.js — CRUD с изоляцией данных (фрагмент getAll и create):", bold=True)
code_block("""exports.getAll = async (req, res, next) => {
  try {
    // Возвращаем только идеи текущего пользователя
    const ideas = await prisma.idea.findMany({ where: { ownerId: req.user.userId } });
    res.json(ideas);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const parsed = ideaCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(422).json({ message: "Ошибка валидации", details: parsed.error.errors });
    }
    const newIdea = await prisma.idea.create({
      data: { ...parsed.data, ownerId: req.user.userId },
    });
    res.status(201).json(newIdea);
  } catch (err) { next(err); }
};""")
p("Методы getById, update и delete аналогично проверяют совпадение ownerId с userId из токена "
  "(findFirst по id и ownerId), что исключает доступ к чужим записям.", align="just")

doc.add_page_break()
h("5. Скриншоты проверки работоспособности API")
p("Проверка выполнялась HTTP-клиентом (Thunder Client / Postman) против запущенного сервера "
  "npm run dev на http://localhost:3000. Сценарий: регистрация двух пользователей, создание "
  "идеи пользователем A и попытка доступа к ней со стороны пользователя B.", align="just")

shot("01_signup_A.png", "Рис. 1 — Регистрация пользователя A: POST /api/auth/signup, ответ 201 Created")
shot("02_login_A.png", "Рис. 2 — Вход пользователя A: POST /api/auth/login, ответ 200 OK с JWT-токеном")
shot("03_create_idea_A.png", "Рис. 3 — Создание идеи с токеном: POST /api/ideas, ответ 201 Created (ownerId=1)")
shot("04_no_token_401.png", "Рис. 4 — Запрос без токена: GET /api/ideas, ответ 401 Unauthorized")
shot("05_isolation_empty.png", "Рис. 5 — Изоляция данных: GET /api/ideas с токеном пользователя B возвращает пустой массив []")
shot("06_foreign_idea_404.png", "Рис. 6 — Попытка получить чужую идею: GET /api/ideas/1 с токеном B, ответ 404")
shot("07_validation_422.png", "Рис. 7 — Валидация zod: POST /api/ideas с пустым title, ответ 422 с деталями ошибки")
shot("08_patch_A.png", "Рис. 8 — Обновление своей идеи: PATCH /api/ideas/1 с токеном A, статус изменён на approved")
shot("09_delete_204.png", "Рис. 9 — Удаление своей идеи: DELETE /api/ideas/1 с токеном A, ответ 204 No Content")
shot("10_dup_email_400.png", "Рис. 10 — Повторная регистрация занятого email: POST /api/auth/signup, ответ 400")
shot("11_db_hashes.png", "Рис. 11 — Таблица User в базе dev.db: колонка passwordHash содержит bcrypt-хэши ($2b$10$…), а не открытые пароли")

h("Вывод")
p("В ходе лабораторной работы было модернизировано серверное приложение: реализовано подключение "
  "к реляционной базе данных SQLite с использованием ORM Prisma (миграции, схемы, клиент). Освоены "
  "принципы безопасной аутентификации: хэширование паролей bcryptjs и выдача/проверка JWT-токенов. "
  "Реализована строгая изоляция данных на уровне запросов к БД — пользователи могут взаимодействовать "
  "только со своими записями (чужие ресурсы возвращаются как 404). Сохранены валидация zod и "
  "централизованная обработка ошибок. Все сценарии проверки подтверждены практически. Цель работы "
  "достигнута; API готов к интеграции с клиентским React-приложением (ЛР07).", align="just")

out = os.path.join(HERE, "ЛР06_Отчёт.docx")
doc.save(out)
print("saved:", out)
