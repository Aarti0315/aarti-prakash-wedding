import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import Navigation from '../components/Navigation';
import { useAppContext } from '../context/AppContext';
import { saveGuestVisit } from '../lib/supabase';
import { WEDDING } from '../config/wedding';
import '../styles/PersonalInvitation.css';

type Phase = 'input' | 'saving' | 'envelope' | 'letter';

/* ── Framer Motion Variants ───────────────────────────────────────── */
const cardVariants: Variants = {
  hidden: { opacity: 0, y: 40, scale: 0.96 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: 'easeOut' } },
  exit:   { opacity: 0, y: -30, scale: 0.96, transition: { duration: 0.4 } },
};

const envelopeVariants: Variants = {
  hidden:  { opacity: 0, scale: 0.7, y: 60 },
  visible: { opacity: 1, scale: 1,   y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, scale: 0.9, y: -40, transition: { duration: 0.4 } },
};

const letterVariants: Variants = {
  hidden:  { opacity: 0, y: 80 },
  visible: { opacity: 1, y: 0,  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, y: -40, transition: { duration: 0.3 } },
};

const flapVariants: Variants = {
  closed: { rotateX: 0 },
  open:   { rotateX: -180, transition: { duration: 0.9, ease: 'easeInOut', delay: 0.5 } },
};

/* ── Personal messages for special guests ─────────────────────── */

const SPECIAL_MESSAGES: Record<string, string> = {
  ankita: `Where do I even begin? We've been friends since so long, and you've seen so many chapters of my life. My happiness, my problems, my little secrets, the people who came into my life and the ones who left — you know it all.

Life has taken us to different places, and even though we don't get to meet as often as we'd like, some friendships never become distant.

Now I'm beginning one of the most beautiful chapters of my life, and I genuinely want you beside me when I take this step.

Please don't let distance keep you away this time. Come with all your love, your smiles and your blessings. I really, really want you there.

Let's make another memory together, one that we'll talk about for years!

Lots of love,
Aarti ❤️`,

  batli: `My tiny little human with the biggest place in my heart! 😂❤️

From 1st standard to today, we've grown up together, made countless memories, shared laughs, silly moments and probably more madness than we can ever remember.

You've never just been a friend; you've been my childhood, my comfort and my bestie.

And now your bestie is getting married! Can you believe it? I need you right there with me, laughing, dancing, getting emotional and making this day even more special.

No excuses, Batli! Your presence is non-negotiable. I want to see that familiar smile on my big day.

Love you, my little Batli!
Your Aarti ❤️`,

  laxmi: `Do you realise how long we've known each other? Since 1st standard! That's a whole childhood of memories behind us.

It's beautiful to think that some people become a part of our lives so early and remain a part of our story even as life changes around us.

And now, one of the biggest moments of my life is here!

I would genuinely love to have you with me on this special day. Come celebrate, smile, dance and shower us with your blessings.

It would mean so much to see a familiar childhood face there as I begin this new journey.

With lots of love,
Aarti ❤️`,

  sejal: `We've known each other since 1st standard, and that itself makes our friendship a sweet part of my childhood story.

Time has passed, we've grown up, and life has brought so many changes. But it's always special to remember the people who have been around since those little school days.

And guess what? I'm getting married!

I would be so happy if you could come and be a part of this beautiful celebration. Come with your beautiful smile and blessings. It wouldn't be the same without you!

Lots of love,
Aarti ❤️`,

  atithi: `Life has a funny and beautiful way of bringing people closer, doesn't it?

We met in kelash park , and with time, our friendship grew into something so special. And now look at us — you've already started your married-life journey, and it's finally my turn!

I know you understand the excitement, emotions, nervousness and happiness that come with this beautiful new beginning.

Now I want you to be there for mine too!

Come celebrate with me, relive a few memories, share some laughter and give me your blessings as I begin my forever.

From one bride to another, I really want you there! 🥹

With love,
Aarti ❤️`,

  sakshi: `I'm genuinely happy that life brought you into my world.

You're one of those people I simply love having in my life. Even when time passes and we don't meet as often, the affection remains.

And now I have something really special to share with you — I'm getting married!

I want you to be a part of this happiness, to celebrate with me, laugh with me and bless us as we begin this new chapter.

Please come. Your presence would make my special day even more beautiful.

Lots of love,
Aarti ❤️`,

  ishwari: `Remember how we all used to be in the same building? You, me, Atithi, Sakshi and Ankita — so many memories connected to one place!

Then life happened, I shifted, distances grew and meeting everyone became a little difficult.

But some memories always stay close to the heart, no matter how far life takes us.

And now I'm getting married! I would absolutely love to have you there to celebrate this special moment with me.

Let's meet again, laugh like old times and make another beautiful memory together.

I really hope you come. It would mean a lot!

Love,
Aarti ❤️`,

  vaishnavi: `My favourite cartoon! 😂❤️

Junior college wouldn't have been the same without you. Those days, the laughter, the random fun and all the madness we shared — I genuinely miss that version of life sometimes.

You have such a special place in my heart, and I want you to be a part of one of the happiest moments of my life.

I'm getting married, Vaishu! And I want my favourite cartoon there, looking pretty, laughing loudly and probably making everyone laugh too!

Please come and make this celebration even crazier and more memorable.

Can't wait to see you!

Love you,
Aarti ❤️`,

  sanjana: `Do you remember our junior college days? Me, you and Vaishu — we really knew how to turn ordinary days into fun memories!

Those moments will always have a special place in my heart. Growing up has changed so many things, but the affection I have for you hasn't changed.

And now, it's time for a brand-new chapter in my life!

I would love to have you there, celebrating, dancing, smiling and making new memories with me.

Please come and be a part of my wedding. Having you there would make me genuinely happy.

Lots of love,
Aarti ❤️`,

  shubham: `Some friendships enter our lives unexpectedly, but somehow become incredibly important.

Since August 2026, you've become someone whose happiness matters to me so much. The way we care for each other, want the best for one another and share our little moments means more to me than I can explain.

I know how attached we are, and I never want you to feel that you're any less important to me just because life is taking me into a new chapter.

I'm getting married, and I genuinely want you to be a part of this special day. Your presence, your smile and your blessings would mean the world to me.

Thank you for being you, for caring so much and for being such an important part of my life.

Please come and celebrate this new beginning with me. I really want you there.

With lots and lots of love,
Aarti ❤️`,

  panga: `Hello meri jaaan! ❤️

Jis din ka hum itne time se intezaar kar rahe the, woh din aa hi gaya! Humari shaadi ka din! 🥹
Bas do month or fir hum hamesha k liye saath ho jaenge or hame koi alag nhi kr skta! 🥰
Meri life ka sabse khubsurat din vo hoga jab mera haath aapke hatho m diya jaega or fir us hath ko koi chhuda nhi paega! 🥹

I love you so much meri jaan . Tere saath puri life bitane k liye m bahot jyada excited hu! 🥰
bas jaldi se ye kuch time bhi bit jao . sabse pehle tujhe invite kr rhi hu apni shadi m 
if tu nhiaaaega to m shadi nhi karungi yaad rakhna . please jaldi se mujhe lene aaja 
i love you bubu ..❤️

Love you, Panga!
Your Aaru ❤️`,
};

/* Recognise spelling variations */
const NAME_ALIASES: Record<string, string> = {
  aarti: 'batli',
  arti: 'batli',
  aarati: 'batli',
  aarthi: 'batli',
  batli: 'batli',

  isha: 'ishwari',
  ishu: 'ishwari',
  ishavari: 'ishwari',
  ishwari: 'ishwari',

  vaishu: 'vaishnavi',
  vaishnavi: 'vaishnavi',

  sanju: 'sanjana',
  sanjana: 'sanjana',

  prakash: 'panga',
};

const GENERAL_MESSAGE = `Some moments in life are too beautiful to celebrate alone, and this is one of them!

I'm beginning a new chapter filled with love, dreams and promises, and I would be so happy to have you as a part of it.

Keep your prettiest outfit ready, bring your biggest smile and come celebrate with us!

Your presence and blessings will make our special day even more memorable.

With love,
Aarti & Prakash ❤️`;

/* Match exact first name + last name */
const normalizeName = (value: string) =>
  value.toLowerCase().trim().replace(/[^a-z]/g, '');

const SPECIAL_GUESTS: Record<string, string> = {
  'ankita|kumawat': 'ankita',
  'sakshi|limbachiya': 'sakshi',
  'shubham|gupta': 'shubham',
  'batli|chandravanshi': 'batli',
  'laxmi|gupta': 'laxmi',
  'atithi|singh': 'atithi',
  'ishwari|iyyer': 'ishwari',
  'sejal|gupta': 'sejal',
  'prakash|prajapati': 'panga',
  
  'sanjana|saw': 'sanjana',
};

const getPersonalMessage = (first: string, last: string) => {
  const firstNormalized = normalizeName(first);
  const lastNormalized = normalizeName(last);

  const firstKey = NAME_ALIASES[firstNormalized] || firstNormalized;

  // Vaishnavi is recognised without a surname
  if (firstKey === 'vaishnavi') {
    return SPECIAL_MESSAGES.vaishnavi;
  }

  // Aarti spelling variations and nicknames
  if (
    firstKey === 'batli' &&
    ['chandravanshi'].includes(lastNormalized)
  ) {
    return SPECIAL_MESSAGES.batli;
  }

  const messageKey = SPECIAL_GUESTS[
    `${firstNormalized}|${lastNormalized}`
  ];

  // Also support recognised first-name aliases
  if (messageKey) {
    return SPECIAL_MESSAGES[messageKey] || GENERAL_MESSAGE;
  }

  if (
    firstKey !== firstNormalized &&
    SPECIAL_GUESTS[`${firstKey}|${lastNormalized}`]
  ) {
    const aliasKey = SPECIAL_GUESTS[`${firstKey}|${lastNormalized}`];
    return SPECIAL_MESSAGES[aliasKey] || GENERAL_MESSAGE;
  }

  return GENERAL_MESSAGE;
};


/* ── Component ────────────────────────────────────────────────────── */
const PersonalInvitation: React.FC = () => {
  const navigate = useNavigate();
  const { setGuestName } = useAppContext();

  const [phase, setPhase] = useState<Phase>('input');
const [firstName, setFirstName] = useState('');
const [lastName, setLastName] = useState('');
const [savedName, setSavedName] = useState('');
  const [guestMessage, setGuestMessage] = useState('');
  const [nameError, setNameError] = useState('');
  const [flapOpen, setFlapOpen] = useState(false);

  /* ── handlers ───────────────────────────────────────────────────── */

const handleSubmit = async () => {
  const first = firstName.trim();
  const last = lastName.trim();
  const message = guestMessage.trim();

  if (first.length < 2 || last.length < 2) {
    setNameError('Please enter both your first name and last name.');
    return;
  }

  if (!message) {
    setNameError('A little blessing from you would make our day even more special. ❤️');
    return;
  }

  const fullName = `${first} ${last}`;

  setNameError('');
  setPhase('saving');
  setSavedName(fullName);
  setGuestName(fullName);

  const result = await saveGuestVisit(fullName, message);

  if (!result.success) {
    setNameError('Your blessing could not be saved. Please try again.');
    setPhase('input');
    return;
  }

  setPhase('envelope');

  // Open flap after 2.5s, switch to letter at 4s
  setTimeout(() => setFlapOpen(true), 2500);
  setTimeout(() => setPhase('letter'), 4000);
};


  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSubmit();
  };


  /* ── Render ─────────────────────────────────────────────────────── */
  return (
    <div className="pi-wrapper">
      {/* Decorative background blobs */}
      <div className="pi-bg-deco" aria-hidden="true">
        <div className="pi-deco-blob pi-deco-blob--tl" />
        <div className="pi-deco-blob pi-deco-blob--br" />
        {/* Floral corner SVGs */}
        <svg className="pi-corner pi-corner--tl" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <g opacity="0.18" fill="#C9A84C">
            <circle cx="20" cy="20" r="8"/>
            <circle cx="40" cy="10" r="5"/>
            <circle cx="10" cy="40" r="5"/>
            <ellipse cx="35" cy="35" rx="14" ry="6" transform="rotate(-45 35 35)"/>
            <ellipse cx="35" cy="35" rx="14" ry="6" transform="rotate(45 35 35)"/>
            <circle cx="35" cy="35" r="4"/>
            <line x1="0" y1="60" x2="60" y2="0" stroke="#C9A84C" strokeWidth="1" opacity="0.4"/>
          </g>
        </svg>
        <svg className="pi-corner pi-corner--br" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <g opacity="0.18" fill="#C9A84C" transform="rotate(180 60 60)">
            <circle cx="20" cy="20" r="8"/>
            <circle cx="40" cy="10" r="5"/>
            <circle cx="10" cy="40" r="5"/>
            <ellipse cx="35" cy="35" rx="14" ry="6" transform="rotate(-45 35 35)"/>
            <ellipse cx="35" cy="35" rx="14" ry="6" transform="rotate(45 35 35)"/>
            <circle cx="35" cy="35" r="4"/>
          </g>
        </svg>
      </div>

      <AnimatePresence mode="wait">

        {/* ═══════════════════════════════════════
            INPUT PHASE
        ═══════════════════════════════════════ */}
        {phase === 'input' && (
          <motion.div
            key="input"
            className="pi-center-stage"
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="pi-card">
              {/* Top Ornament */}
              <div className="pi-ornament-top" aria-hidden="true">
                <svg viewBox="0 0 200 60" xmlns="http://www.w3.org/2000/svg" className="pi-ornament-svg">
                  <defs>
                    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%"   stopColor="#9B7A28"/>
                      <stop offset="50%"  stopColor="#C9A84C"/>
                      <stop offset="100%" stopColor="#E8C860"/>
                    </linearGradient>
                  </defs>
                  {/* Arch */}
                  <path d="M 20 55 Q 100 5 180 55" stroke="url(#goldGrad)" strokeWidth="1.5" fill="none"/>
                  <path d="M 30 55 Q 100 15 170 55" stroke="url(#goldGrad)" strokeWidth="0.8" fill="none" opacity="0.5"/>
                  {/* Lotus center */}
                  <ellipse cx="100" cy="30" rx="8"  ry="5"  fill="url(#goldGrad)" opacity="0.9"/>
                  <ellipse cx="100" cy="30" rx="12" ry="4"  fill="none" stroke="url(#goldGrad)" strokeWidth="1"/>
                  <ellipse cx="100" cy="30" rx="16" ry="3"  fill="none" stroke="url(#goldGrad)" strokeWidth="0.6" opacity="0.6"/>
                  {/* Side stars */}
                  <text x="55"  y="45" fontSize="10" fill="url(#goldGrad)" textAnchor="middle">✦</text>
                  <text x="145" y="45" fontSize="10" fill="url(#goldGrad)" textAnchor="middle">✦</text>
                  {/* Horizontal rule */}
                  <line x1="10" y1="57" x2="90"  y2="57" stroke="url(#goldGrad)" strokeWidth="0.8" opacity="0.6"/>
                  <line x1="110" y1="57" x2="190" y2="57" stroke="url(#goldGrad)" strokeWidth="0.8" opacity="0.6"/>
                  <circle cx="100" cy="57" r="2" fill="url(#goldGrad)"/>
                </svg>
              </div>

              <h1 className="pi-title">A Little Blessing, A Lifetime of Love</h1>
              <p className="pi-subtitle">
                Share your love and blessings as we begin our forever.
              </p>

            <div className="pi-input-group">
  <input
    className={`pi-input ${nameError ? 'pi-input--error' : ''}`}
    type="text"
    placeholder="Enter Your First Name"
    value={firstName}
    onChange={(e) => {
      setFirstName(e.target.value);
      if (nameError) setNameError('');
    }}
    onKeyDown={handleKeyDown}
    autoComplete="given-name"
    aria-label="Your first name"
    maxLength={40}
  />

  <input
    className={`pi-input ${nameError ? 'pi-input--error' : ''}`}
    type="text"
    placeholder="Enter Your Last Name"
    value={lastName}
    onChange={(e) => {
      setLastName(e.target.value);
      if (nameError) setNameError('');
    }}
    onKeyDown={handleKeyDown}
    autoComplete="family-name"
    aria-label="Your last name"
    maxLength={40}
  />

  
</div>

       <div className="pi-input-group">
  <textarea
    className="pi-input pi-message-input"
    placeholder="Write your blessings or a special message for us."
    value={guestMessage}
    onChange={(e) => {
      setGuestMessage(e.target.value);
      if (nameError) setNameError('');
    }}
    rows={4}
    maxLength={1000}
    aria-label="Your blessings or message"
  />
</div>

{nameError && <p className="pi-error-msg" role="alert">{nameError}</p>}
              <p className="pi-privacy-note" id="pi-privacy">
                ✦ Your name and message will be saved privately for Aarti & Prakash.
              </p>

              
<button
  className="pi-submit-btn"
  onClick={handleSubmit}
  disabled={
    firstName.trim().length < 2 ||
    lastName.trim().length < 2 ||
    guestMessage.trim().length === 0
  }
>
  Send Your Blessings ✦
</button>

            </div>
          </motion.div>
        )}

        {/* ═══════════════════════════════════════
            SAVING PHASE
        ═══════════════════════════════════════ */}
        {phase === 'saving' && (
          <motion.div
            key="saving"
            className="pi-center-stage"
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="pi-loading">
              <div className="pi-loading-text">Preparing your invitation</div>
              <div className="pi-dots" aria-label="Loading">
                <span className="pi-dot" />
                <span className="pi-dot" />
                <span className="pi-dot" />
              </div>
            </div>
          </motion.div>
        )}

        {/* ═══════════════════════════════════════
            ENVELOPE PHASE
        ═══════════════════════════════════════ */}
        {phase === 'envelope' && (
          <motion.div
            key="envelope"
            className="pi-center-stage"
            variants={envelopeVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="envelope-wrap" style={{ perspective: '1000px' }}>
              {/* Envelope body (back) */}
              <div className="envelope-body">

                {/* Animated flap */}
                <motion.div
                  className="envelope-flap"
                  variants={flapVariants}
                  initial="closed"
                  animate={flapOpen ? 'open' : 'closed'}
                  style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
                />

                {/* Envelope face content */}
                <div className="envelope-face">
                  <div className="envelope-to-label">To,</div>
                  <div className="envelope-name">{savedName}</div>
                  <div className="envelope-from">
                    With love — {WEDDING.bride} &amp; {WEDDING.groom}
                  </div>
                </div>

                {/* Wax seal */}
                <div className="wax-seal" aria-label="Wax seal">
                  <span className="wax-seal-monogram">AP</span>
                </div>
              </div>

              <p className="envelope-hint" aria-live="polite">
                {flapOpen ? 'Opening your invitation…' : 'Your invitation has arrived ✦'}
              </p>
            </div>
          </motion.div>
        )}

        {/* ═══════════════════════════════════════
            LETTER PHASE
        ═══════════════════════════════════════ */}
        {phase === 'letter' && (
          <motion.div
            key="letter"
            className="pi-center-stage pi-center-stage--letter"
            variants={letterVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <Navigation />

            <div className="letter-wrap">
              {/* Floral border decoration */}
              <div className="letter-border-deco" aria-hidden="true">
                <span className="lbd-corner lbd-corner--tl">❧</span>
                <span className="lbd-corner lbd-corner--tr">❧</span>
                <span className="lbd-corner lbd-corner--bl">❧</span>
                <span className="lbd-corner lbd-corner--br">❧</span>
                <span className="lbd-top">✦ ❁ ✦ ❁ ✦ ❁ ✦ ❁ ✦</span>
                <span className="lbd-bottom">✦ ❁ ✦ ❁ ✦ ❁ ✦ ❁ ✦</span>
              </div>

              <div className="letter-content">
                {/* Header ornament */}
                <div className="letter-header-ornament" aria-hidden="true">
                  <svg viewBox="0 0 160 32" xmlns="http://www.w3.org/2000/svg" className="letter-ornament-svg">
                    <line x1="0" y1="16" x2="55" y2="16" stroke="#C9A84C" strokeWidth="0.8" opacity="0.7"/>
                    <text x="80" y="20" fontSize="12" fill="#C9A84C" textAnchor="middle">✦</text>
                    <line x1="105" y1="16" x2="160" y2="16" stroke="#C9A84C" strokeWidth="0.8" opacity="0.7"/>
                  </svg>
                </div>

                <p className="letter-salutation">Dear {savedName},</p>

                <p
  className="letter-body-para"
  style={{ whiteSpace: 'pre-line' }}
>
 {getPersonalMessage(firstName, lastName)}
</p>

                
                

                <div className="letter-sign">
                  <div className="letter-sign-closing">With love and blessings,</div>
                  <div className="letter-sign-names">
                    {WEDDING.bride} &amp; {WEDDING.groom}
                  </div>
                  <div className="letter-sign-ornament" aria-hidden="true">✦</div>
                </div>
              </div>

              {/* CTA */}
              <div className="letter-cta">
                <button
                  className="pi-submit-btn"
                  onClick={() => navigate('/celebration')}
                >
                  Continue to Celebration ✦
                </button>
              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};

export default PersonalInvitation;
