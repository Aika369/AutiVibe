import type { Metadata } from "next";
import type { Locale } from "@/db/schema";
import { config } from "@/lib/config";
import { translator } from "@/lib/i18n";
import { getLocale } from "@/lib/session";

export const metadata: Metadata = { title: "Data promise" };

type Block = { h: string; p: string };

const PROMISE: Record<Locale, Block[]> = {
  ru: [
    { h: "Где хранятся данные", p: "Все персональные данные хранятся в базе данных на территории Республики Казахстан, как требует статья 12 Закона «О персональных данных и их защите». Платформа отказывается запускаться в рабочем режиме, если это условие не выполнено." },
    { h: "Что мы храним о ребёнке", p: "Имя или домашнее имя, год рождения и язык. Мы не храним ИИН, точную дату рождения, адрес и диагноз. Цели, план, отметки и сообщения — это учебно-развивающая запись, а не медицинская карта." },
    { h: "Кто видит записи", p: "Только специалисты центра, назначенные вашему ребёнку, — и только после вашего согласия. Члены семьи, которых вы пригласили. Руководитель центра видит лишь обобщённые числа по всему центру. Команда платформы не имеет доступа к записям детей." },
    { h: "Помощник для письма", p: "Работает, только если вы дали на это отдельное согласие. Перед обработкой из текста удаляются имена, телефоны, e-mail и ИИН. Помощник не ставит диагнозов, не советует лекарств и не обещает результатов; каждый черновик плана проверяет и утверждает специалист. Если помощник работает за пределами Казахстана, нужно ещё одно отдельное согласие." },
    { h: "Чего мы никогда не делаем", p: "Не продаём данные. Не показываем рекламу. Не подключаем сторонние счётчики и трекеры — браузер технически не может отправить данные на посторонние сайты." },
    { h: "Исследования", p: "Только по отдельному согласию, только исследования, одобренные этическим комитетом, и каждый раз — с отдельным решением об участии." },
    { h: "Ваши права", p: "Вы можете отозвать любое согласие в разделе «Согласия» в любой момент. Отзыв согласия на общий план закрывает запись для центра. Чтобы получить копию данных или удалить их, напишите в поддержку центра или платформы." },
  ],
  kk: [
    { h: "Деректер қай жерде сақталады", p: "Барлық дербес деректер «Дербес деректер және оларды қорғау туралы» Заңның 12-бабына сәйкес Қазақстан Республикасының аумағындағы дерекқорда сақталады. Бұл шарт орындалмаса, платформа жұмыс режимінде іске қосылмайды." },
    { h: "Бала туралы не сақтаймыз", p: "Есімі не үйдегі аты, туған жылы және тілі. ЖСН, нақты туған күні, мекенжайы мен диагнозын сақтамаймыз. Мақсаттар, жоспар, белгілер мен хабарламалар — медициналық карта емес, оқу-дамыту жазбасы." },
    { h: "Жазбаларды кім көреді", p: "Тек балаңызға тағайындалған орталық мамандары — және тек сіздің келісіміңізден кейін. Сіз шақырған отбасы мүшелері. Орталық басшысы бүкіл орталық бойынша жалпыланған сандарды ғана көреді. Платформа командасының балалар жазбаларына қолжетімділігі жоқ." },
    { h: "Жазу көмекшісі", p: "Тек бөлек келісім берсеңіз ғана жұмыс істейді. Өңдеу алдында мәтіннен есімдер, телефондар, e-mail және ЖСН жойылады. Көмекші диагноз қоймайды, дәрі ұсынбайды және нәтижеге уәде бермейді; әр жоспар жобасын маман тексеріп, бекітеді. Көмекші Қазақстаннан тыс жұмыс істесе, тағы бір бөлек келісім қажет." },
    { h: "Біз ешқашан не істемейміз", p: "Деректерді сатпаймыз. Жарнама көрсетпейміз. Бөгде есептегіштер мен трекерлерді қоспаймыз — браузер деректерді бөгде сайттарға техникалық тұрғыдан жібере алмайды." },
    { h: "Зерттеулер", p: "Тек бөлек келісіммен, тек этикалық комитет мақұлдаған зерттеулер және әр жолы қатысу туралы жеке шешіммен." },
    { h: "Құқықтарыңыз", p: "«Келісімдер» бөлімінде кез келген келісімді кез келген уақытта қайтарып ала аласыз. Ортақ жоспарға келісімді қайтарып алу жазбаны орталық үшін жабады. Деректердің көшірмесін алу немесе оларды жою үшін орталыққа не платформаның қолдау қызметіне жазыңыз." },
  ],
  en: [
    { h: "Where data is stored", p: "All personal data is stored in a database located in the Republic of Kazakhstan, as Article 12 of the Law on Personal Data and Their Protection requires. The platform refuses to start in production if that is not the case." },
    { h: "What we keep about a child", p: "A first name or nickname, birth year and language. We do not store the IIN, full date of birth, address or diagnosis. Goals, plans, logs and messages form an educational support record, not a medical record." },
    { h: "Who can see the record", p: "Only the centre specialists assigned to your child, and only after you consent. Family members you invite. The centre director sees aggregate numbers for the whole centre, never an individual child's record. The platform team has no access to children's records." },
    { h: "The writing assistant", p: "It only runs if you have given separate consent. Names, phone numbers, e-mail addresses and IINs are removed from text before processing. It does not diagnose, suggest medication or promise results, and every draft plan is checked and approved by a specialist. If the assistant runs outside Kazakhstan, a further separate consent is needed." },
    { h: "What we never do", p: "We never sell data. We show no advertising. We use no third-party analytics or trackers — the browser is technically prevented from sending data to other sites." },
    { h: "Research", p: "Only with separate consent, only for studies approved by an ethics committee, and always with a separate decision to take part." },
    { h: "Your rights", p: "You can withdraw any consent at any time on the Consents page. Withdrawing consent for the shared plan closes the record to the centre. To get a copy of your data or have it deleted, contact your centre or platform support." },
  ],
};

export default async function DataPromise() {
  const locale = await getLocale();
  const tr = translator(locale);
  return (
    <div className="page medium stack-lg">
      <h1>{tr("data.title")}</h1>
      <div className="stack-lg">
        {PROMISE[locale].map((b) => (
          <section key={b.h} className="stack" style={{ gap: 8 }}>
            <h2 style={{ fontSize: 19 }}>{b.h}</h2>
            <p>{b.p}</p>
          </section>
        ))}
      </div>
      <section className="panel stack">
        <span className="label">This deployment</span>
        <table className="facts">
          <tbody>
            <tr><td>Data residency</td><td>{config.dataResidency === "kz" ? "Kazakhstan" : "NOT KAZAKHSTAN"}</td></tr>
            <tr><td>Assistant</td><td>{config.ai.provider === "mock" ? "templates only (no model)" : `${config.ai.provider} · ${config.ai.residency === "kz" ? "in Kazakhstan" : "outside Kazakhstan"}`}</td></tr>
            <tr><td>Third-party trackers</td><td>none (Content-Security-Policy: connect-src &apos;self&apos;)</td></tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}
