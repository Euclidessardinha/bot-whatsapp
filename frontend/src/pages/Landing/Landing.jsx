import React, { useEffect, useRef, useState } from 'react';
import './Landing.css';

const FOOD_IMAGES = {
  chicken:
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',
  fries:
    'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85',
  pizza:
    'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85',
  restaurant:
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85',
};

const Icon = ({ name, size = 22, stroke = 2 }) => {
  const paths = {
    message: (
      <>
        <path d="M21 11.5a8.4 8.4 0 0 1-9 8.5 9.8 9.8 0 0 1-4-.8L3 21l1.8-4.4A8.3 8.3 0 0 1 3 11.5 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z" />
        <path d="M8 11h.01M12 11h.01M16 11h.01" />
      </>
    ),

    image: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="8.5" cy="9" r="1.5" />
        <path d="m21 15-5-5L5 20" />
      </>
    ),

    box: (
      <>
        <path d="m21 8-9 5-9-5 9-5 9 5Z" />
        <path d="M3 8v8l9 5 9-5V8" />
        <path d="M12 13v8" />
      </>
    ),

    clipboard: (
      <>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4V3h6v1M8 9h8M8 13h8M8 17h5" />
      </>
    ),

    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),

    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
        <circle cx="9.5" cy="7" r="4" />
        <path d="M17 3.2a4 4 0 0 1 0 7.6M21 21v-2a4 4 0 0 0-3-3.9" />
      </>
    ),

    chart: (
      <>
        <path d="M4 19V5M4 19h17" />
        <path d="m7 15 4-4 3 2 5-7" />
      </>
    ),

    dollar: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M15 8.5c-.7-.7-1.7-1-3-1-1.8 0-3 .8-3 2s1.2 2 3 2 3 .8 3 2-1.2 2-3 2c-1.3 0-2.3-.3-3-1M12 5v14" />
      </>
    ),

    smartphone: (
      <>
        <rect x="6" y="2" width="12" height="20" rx="2" />
        <path d="M10 18h4" />
      </>
    ),

    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V20h-2.6v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1A1.7 1.7 0 0 0 8 15a1.7 1.7 0 0 0-1.6-1H6v-2.6h.4A1.7 1.7 0 0 0 8 10a1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6V5h2.6v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.4V14h-.4a1.7 1.7 0 0 0-1.6 1Z" />
      </>
    ),

    qr: (
      <>
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
        <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 19h2M19 14h2" />
      </>
    ),

    menu: (
      <>
        <path d="M4 6h16M4 12h16M4 18h16" />
      </>
    ),

    close: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),

    arrow: (
      <>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </>
    ),

    check: (
      <>
        <path d="m5 12 4 4L19 6" />
      </>
    ),

    bot: (
      <>
        <rect x="4" y="7" width="16" height="12" rx="3" />
        <path d="M12 3v4M8 12h.01M16 12h.01M8 16h8" />
      </>
    ),

    support: (
      <>
        <path d="M4 14a8 8 0 0 1 16 0" />
        <path d="M4 14v3a2 2 0 0 0 2 2h2v-5H4ZM20 14v3a2 2 0 0 1-2 2h-2v-5h4Z" />
        <path d="M12 21h3" />
      </>
    ),

    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.message}
    </svg>
  );
};

const scenarios = [
  {
    id: 'welcome',
    label: 'Boas-vindas',
    icon: 'message',
    title: 'Mensagem de boas-vindas',
    description:
      'A empresa pode configurar uma mensagem automática e incluir uma imagem para apresentar o negócio ao cliente.',
  },
  {
    id: 'catalog',
    label: 'Catálogo',
    icon: 'box',
    title: 'Produtos com imagem',
    description:
      'O cliente recebe produtos com foto, descrição e preço diretamente na conversa.',
  },
  {
    id: 'order',
    label: 'Pedido',
    icon: 'clipboard',
    title: 'Pedido em poucos segundos',
    description:
      'O cliente escolhe o produto e informa a quantidade. O bot registra tudo no carrinho.',
  },
  {
    id: 'checkout',
    label: 'Finalização',
    icon: 'check',
    title: 'Resumo antes de confirmar',
    description:
      'Antes de finalizar, o cliente visualiza os itens, quantidades e valor total do pedido.',
  },
  {
    id: 'unknown',
    label: 'Mensagem não entendida',
    icon: 'bot',
    title: 'Quando o bot não entende',
    description:
      'O sistema não inventa respostas. Quando necessário, orienta o cliente ou encaminha para atendimento.',
  },
  {
    id: 'support',
    label: 'Atendimento',
    icon: 'support',
    title: 'Atendimento humano',
    description:
      'A empresa pode oferecer suporte humano quando a situação exigir intervenção da equipe.',
  },
];

const dashboardItems = Array.from({ length: 8 }, (_, index) => ({
  id: index + 1,
  title: [
    'Visão geral',
    'Pedidos',
    'Clientes',
    'Produtos',
    'Informações',
    'WhatsApp',
    'Configurações',
    'Relatórios',
  ][index],
  image: `/landing/dashboard-${String(index + 1).padStart(2, '0')}.png`,
}));

const steps = [
  {
    id: 1,
    title: 'Cadastre sua empresa',
    description:
      'Informe os dados da empresa e configure as opções que deseja disponibilizar aos clientes.',
    icon: 'settings',
  },
  {
    id: 2,
    title: 'Cadastre produtos ou serviços',
    description:
      'Adicione nome, descrição, preço, disponibilidade e imagens para construir seu catálogo.',
    icon: 'box',
  },
  {
    id: 3,
    title: 'Conecte o WhatsApp',
    description:
      'Faça a conexão da conta por QR Code ou através de número de telefone e código de emparelhamento.',
    icon: 'qr',
  },
  {
    id: 4,
    title: 'Acompanhe tudo',
    description:
      'Consulte pedidos, clientes, produtos e informações através do painel da sua empresa.',
    icon: 'chart',
  },
];

function WhatsAppBubble({
  children,
  type = 'bot',
  time = '10:32',
  image,
}) {
  return (
    <div className={`wa-row ${type}`}>
      <div className={`wa-bubble ${type}`}>
        {image && (
          <img
            className="wa-message-image"
            src={image}
            alt=""
          />
        )}

        <div className="wa-message-content">{children}</div>

        <div className="wa-time">
          {time}
          {type === 'client' && (
            <span className="wa-checks">✓✓</span>
          )}
        </div>
      </div>
    </div>
  );
}

function PhoneWelcome() {
  return (
    <>
      <WhatsAppBubble type="client" time="10:31">
        Olá! 👋
      </WhatsAppBubble>

      <WhatsAppBubble
        type="bot"
        time="10:31"
        image={FOOD_IMAGES.restaurant}
      >
        <strong>Olá! Seja muito bem-vindo! 😊</strong>
        <br />
        Somos o <strong>Restaurante Coma Bem</strong>.
        <br />
        Como podemos ajudar?
      </WhatsAppBubble>

      <WhatsAppBubble type="client" time="10:32">
        Quero conhecer o menu.
      </WhatsAppBubble>

      <WhatsAppBubble type="bot" time="10:32">
        Claro! Vou mostrar nossas opções para você. 🍔
      </WhatsAppBubble>
    </>
  );
}

function PhoneCatalog() {
  const products = [
    {
      name: 'Chicken Burger',
      description:
        'Frango crocante, queijo, alface e molho especial.',
      price: '400 MT',
      image: FOOD_IMAGES.chicken,
    },
    {
      name: 'Batata Frita',
      description: 'Porção crocante e dourada.',
      price: '150 MT',
      image: FOOD_IMAGES.fries,
    },
    {
      name: 'Pizza Especial',
      description:
        'Molho da casa, queijo e ingredientes selecionados.',
      price: '650 MT',
      image: FOOD_IMAGES.pizza,
    },
  ];

  return (
    <>
      <WhatsAppBubble type="client" time="10:35">
        Quais são os produtos que vocês têm?
      </WhatsAppBubble>

      <WhatsAppBubble type="bot" time="10:35">
        <strong>🍽️ Nosso menu</strong>
        <br />
        Veja algumas opções:
      </WhatsAppBubble>

      <div className="wa-products">
        {products.map((product) => (
          <div className="wa-product-card" key={product.name}>
            <img src={product.image} alt={product.name} />

            <div className="wa-product-info">
              <strong>{product.name}</strong>
              <span>{product.description}</span>
              <b>{product.price}</b>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function PhoneOrder() {
  return (
    <>
      <WhatsAppBubble type="client" time="10:41">
        Quero 2 chicken
      </WhatsAppBubble>

      <WhatsAppBubble type="bot" time="10:41">
        <strong>Pedido adicionado! 🛒</strong>
        <br />
        2x Chicken Burger
        <br />
        <strong>Total: 800 MT</strong>
      </WhatsAppBubble>

      <WhatsAppBubble type="client" time="10:42">
        E uma batata.
      </WhatsAppBubble>

      <WhatsAppBubble type="bot" time="10:42">
        1x Batata Frita adicionada.
        <br />
        <strong>Total: 950 MT</strong>
      </WhatsAppBubble>
    </>
  );
}

function PhoneCheckout() {
  return (
    <>
      <WhatsAppBubble type="client" time="10:48">
        Quero finalizar o pedido.
      </WhatsAppBubble>

      <WhatsAppBubble type="bot" time="10:48">
        <strong>🧾 Resumo do pedido</strong>
        <br />
        2x Chicken Burger — 800 MT
        <br />
        1x Batata Frita — 150 MT
        <br />
        ─────────────
        <br />
        <strong>Total: 950 MT</strong>
      </WhatsAppBubble>

      <WhatsAppBubble type="bot" time="10:49">
        Podemos confirmar o pedido?
      </WhatsAppBubble>

      <WhatsAppBubble type="client" time="10:49">
        Sim, pode confirmar.
      </WhatsAppBubble>
    </>
  );
}

function PhoneUnknown() {
  return (
    <>
      <WhatsAppBubble type="client" time="11:02">
        Quero aquela coisa que vocês têm.
      </WhatsAppBubble>

      <WhatsAppBubble type="bot" time="11:02">
        <strong>Não consegui identificar o produto.</strong>
        <br />
        Pode dizer o nome do produto ou escolher uma opção do menu?
      </WhatsAppBubble>

      <WhatsAppBubble type="client" time="11:03">
        Quero Chicken Burger.
      </WhatsAppBubble>

      <WhatsAppBubble type="bot" time="11:03">
        Perfeito! Encontrei o Chicken Burger. 😊
      </WhatsAppBubble>
    </>
  );
}

function PhoneSupport() {
  return (
    <>
      <WhatsAppBubble type="client" time="11:10">
        Preciso falar com uma pessoa.
      </WhatsAppBubble>

      <WhatsAppBubble type="bot" time="11:10">
        <strong>Claro. 👤</strong>
        <br />
        Vou encaminhar você para nossa equipe de atendimento.
      </WhatsAppBubble>

      <WhatsAppBubble type="bot" time="11:11">
        Um atendente continuará a conversa assim que estiver
        disponível.
      </WhatsAppBubble>

      <WhatsAppBubble type="client" time="11:12">
        Obrigado!
      </WhatsAppBubble>
    </>
  );
}

function PhoneScenario({ scenario }) {
  switch (scenario.id) {
    case 'welcome':
      return <PhoneWelcome />;

    case 'catalog':
      return <PhoneCatalog />;

    case 'order':
      return <PhoneOrder />;

    case 'checkout':
      return <PhoneCheckout />;

    case 'unknown':
      return <PhoneUnknown />;

    case 'support':
      return <PhoneSupport />;

    default:
      return <PhoneWelcome />;
  }
}

function PhoneMockup({ scenario }) {
  return (
    <div className="phone-shell">
      <div className="phone-side-button phone-side-button-top" />
      <div className="phone-side-button phone-side-button-bottom" />

      <div className="phone-frame">
        <div className="phone-notch">
          <span />
        </div>

        <div className="wa-header">
          <div className="wa-header-back">‹</div>

          <div className="wa-avatar">
            <span>CB</span>
          </div>

          <div className="wa-header-info">
            <strong>Restaurante Coma Bem</strong>
            <span>online</span>
          </div>

          <div className="wa-header-actions">
            <span>⌕</span>
            <span>⋮</span>
          </div>
        </div>

        <div className="wa-chat">
          <div className="wa-day">HOJE</div>

          <PhoneScenario scenario={scenario} />
        </div>

        <div className="wa-composer">
          <div className="wa-input">
            <span>Mensagem</span>
            <b>⌁</b>
          </div>

          <div className="wa-send">➤</div>
        </div>
      </div>
    </div>
  );
}

function DashboardMockup({ item }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <div>
          <span className="dashboard-window-dot" />
          <span className="dashboard-window-dot" />
          <span className="dashboard-window-dot" />
        </div>

        <span>{item.title}</span>
      </div>

      {!failed ? (
        <img
          src={item.image}
          alt={`Dashboard ${item.title}`}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="dashboard-placeholder">
          <div className="placeholder-sidebar">
            <div className="placeholder-logo" />
            <div />
            <div />
            <div />
            <div />
            <div />
          </div>

          <div className="placeholder-main">
            <div className="placeholder-topbar" />

            <div className="placeholder-stats">
              <div />
              <div />
              <div />
              <div />
            </div>

            <div className="placeholder-content">
              <div className="placeholder-chart">
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>

              <div className="placeholder-table">
                <div />
                <div />
                <div />
                <div />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-card-label">
        <span>Bot WhatsApp</span>
        <strong>{item.title}</strong>
      </div>
    </div>
  );
}

function FeatureIcon({ name }) {
  return (
    <div className="feature-icon">
      <Icon name={name} size={25} />
    </div>
  );
}

export default function Landing() {
  const [activeScenario, setActiveScenario] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scenarioRef = useRef(null);
  const dashboardRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);

    const element = document.getElementById(id);

    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  const previousScenario = () => {
    setActiveScenario((current) =>
      current === 0 ? scenarios.length - 1 : current - 1
    );
  };

  const nextScenario = () => {
    setActiveScenario((current) =>
      current === scenarios.length - 1 ? 0 : current + 1
    );
  };

  const scrollDashboard = (direction) => {
    if (!dashboardRef.current) return;

    dashboardRef.current.scrollBy({
      left: direction * 450,
      behavior: 'smooth',
    });
  };

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-container header-inner">
          <button
            className="landing-logo"
            onClick={() => scrollToSection('inicio')}
            aria-label="Ir para o início"
          >
            <span className="logo-image-wrap">
              <img src="/logo.png" alt="Bot WhatsApp" />
            </span>

            <span className="logo-text">
              <strong>Bot</strong>
              <b>WhatsApp</b>
            </span>
          </button>

          <nav className="desktop-nav">
            <button
              onClick={() => scrollToSection('funcionalidades')}
            >
              Funcionalidades
            </button>

            <button
              onClick={() => scrollToSection('como-funciona')}
            >
              Como funciona
            </button>

            <button
              onClick={() => scrollToSection('demonstracao')}
            >
              Demonstração
            </button>
          </nav>

          <div className="header-actions">
            <button
              className="header-login"
              onClick={() => {
                window.location.href = '/login';
              }}
            >
              Entrar
            </button>

            <button
              className="header-cta"
              onClick={() => {
                window.location.href = '/cadastro';
              }}
            >
              Começar agora
              <Icon name="arrow" size={17} />
            </button>
          </div>

          <button
            className="mobile-menu-button"
            onClick={() =>
              setMobileMenuOpen((value) => !value)
            }
            aria-label="Abrir menu"
            aria-expanded={mobileMenuOpen}
          >
            <Icon
              name={mobileMenuOpen ? 'close' : 'menu'}
              size={25}
            />
          </button>
        </div>

        <div
          className={`mobile-nav ${
            mobileMenuOpen ? 'open' : ''
          }`}
        >
          <button
            onClick={() =>
              scrollToSection('funcionalidades')
            }
          >
            <Icon name="settings" size={19} />
            Funcionalidades
          </button>

          <button
            onClick={() =>
              scrollToSection('como-funciona')
            }
          >
            <Icon name="arrow" size={19} />
            Como funciona
          </button>

          <button
            onClick={() =>
              scrollToSection('demonstracao')
            }
          >
            <Icon name="smartphone" size={19} />
            Demonstração
          </button>

          <button
            className="mobile-login"
            onClick={() => {
              setMobileMenuOpen(false);
              window.location.href = '/login';
            }}
          >
            Entrar
          </button>

          <button
            className="mobile-start"
            onClick={() => {
              setMobileMenuOpen(false);
              window.location.href = '/cadastro';
            }}
          >
            Começar agora
          </button>
        </div>
      </header>

      <main>
        <section className="hero-section" id="inicio">
          <div className="hero-glow hero-glow-one" />
          <div className="hero-glow hero-glow-two" />

          <div className="landing-container hero-grid">
            <div className="hero-copy">
              <div className="hero-badge">
                <span className="hero-badge-dot" />
                WhatsApp automatizado para sua empresa
              </div>

              <h1>
                Transforme seu
                <span> WhatsApp </span>
                em uma máquina de vendas.
              </h1>

              <p>
                Receba clientes, apresente produtos e serviços,
                registre pedidos e acompanhe tudo em um único
                lugar.
              </p>

              <div className="hero-buttons">
                <button
                  className="primary-button"
                  onClick={() => {
                    window.location.href = '/cadastro';
                  }}
                >
                  Criar minha empresa
                  <Icon name="arrow" size={18} />
                </button>

                <button
                  className="secondary-button"
                  onClick={() =>
                    scrollToSection('demonstracao')
                  }
                >
                  Ver demonstração
                  <Icon name="smartphone" size={18} />
                </button>
              </div>

              <div className="hero-trust">
                <div className="trust-item">
                  <Icon name="check" size={17} />
                  Sem complicação
                </div>

                <div className="trust-item">
                  <Icon name="check" size={17} />
                  Multiempresa
                </div>

                <div className="trust-item">
                  <Icon name="check" size={17} />
                  Feito para WhatsApp
                </div>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-visual-glow" />

              <div className="floating-card floating-card-top">
                <div className="floating-icon">
                  <Icon name="message" size={18} />
                </div>

                <div>
                  <strong>Mensagem recebida</strong>
                  <span>Cliente iniciou uma conversa</span>
                </div>
              </div>

              <PhoneMockup scenario={scenarios[0]} />

              <div className="floating-card floating-card-bottom">
                <div className="floating-icon">
                  <Icon name="check" size={18} />
                </div>

                <div>
                  <strong>Pedido confirmado</strong>
                  <span>950 MT • agora</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="stats-section">
          <div className="landing-container stats-grid">
            <div className="stat-item">
              <strong>24/7</strong>
              <span>Atendimento automático</span>
            </div>

            <div className="stat-item">
              <strong>1 painel</strong>
              <span>Para controlar sua operação</span>
            </div>

            <div className="stat-item">
              <strong>Multiempresa</strong>
              <span>
                Cada empresa com seus próprios dados
              </span>
            </div>

            <div className="stat-item">
              <strong>WhatsApp</strong>
              <span>
                O canal que seus clientes já usam
              </span>
            </div>
          </div>
        </section>

        <section
          className="features-section"
          id="funcionalidades"
        >
          <div className="landing-container">
            <div className="section-heading">
              <span className="section-kicker">
                Tudo em um só lugar
              </span>

              <h2>
                Sua empresa no controle.
                <span> Seu cliente bem atendido.</span>
              </h2>

              <p>
                O Bot WhatsApp reúne as ferramentas essenciais
                para automatizar conversas e organizar a
                operação da sua empresa.
              </p>
            </div>

            <div className="feature-grid">
              <article className="feature-card feature-card-large">
                <FeatureIcon name="message" />

                <h3>Mensagem de boas-vindas</h3>

                <p>
                  Configure a mensagem que o cliente recebe ao
                  iniciar uma conversa e, se quiser, adicione uma
                  imagem para apresentar sua empresa.
                </p>

                <div className="mini-chat-preview">
                  <div className="mini-avatar">CB</div>

                  <div className="mini-chat-content">
                    <strong>Restaurante Coma Bem</strong>

                    <span>
                      Olá! Seja muito bem-vindo! 👋
                    </span>

                    <div className="mini-image-preview">
                      <img
                        src={FOOD_IMAGES.restaurant}
                        alt=""
                      />
                    </div>
                  </div>
                </div>
              </article>

              <article className="feature-card">
                <FeatureIcon name="box" />

                <h3>Produtos e serviços</h3>

                <p>
                  Cadastre os produtos ou serviços da sua empresa
                  e deixe o bot apresentar as opções para os
                  clientes.
                </p>
              </article>

              <article className="feature-card">
                <FeatureIcon name="image" />

                <h3>Imagens no catálogo</h3>

                <p>
                  Cada produto ou serviço pode ter sua própria
                  imagem, deixando a experiência mais visual e
                  profissional.
                </p>
              </article>

              <article className="feature-card">
                <FeatureIcon name="clipboard" />

                <h3>Controle de pedidos</h3>

                <p>
                  Veja todos os pedidos registrados pela empresa
                  com data, hora, itens, quantidades e valores.
                </p>
              </article>

              <article className="feature-card">
                <FeatureIcon name="users" />

                <h3>Conheça seus clientes</h3>

                <p>
                  Saiba qual cliente realizou cada pedido e
                  acompanhe o número de clientes da sua empresa.
                </p>
              </article>

              <article className="feature-card">
                <FeatureIcon name="dollar" />

                <h3>Valor estimado</h3>

                <p>
                  Tenha uma visão do valor estimado gerado pelos
                  pedidos para acompanhar melhor o desempenho da
                  operação.
                </p>
              </article>

              <article className="feature-card feature-card-wide">
                <FeatureIcon name="chart" />

                <div className="feature-wide-content">
                  <h3>
                    Uma visão completa da sua operação
                  </h3>

                  <p>
                    Acompanhe pedidos, clientes, produtos e
                    informações da empresa em um painel criado
                    para facilitar sua rotina.
                  </p>

                  <div className="feature-points">
                    <span>
                      <Icon name="check" size={16} />
                      Pedidos por data e hora
                    </span>

                    <span>
                      <Icon name="check" size={16} />
                      Cliente de cada pedido
                    </span>

                    <span>
                      <Icon name="check" size={16} />
                      Número de clientes
                    </span>

                    <span>
                      <Icon name="check" size={16} />
                      Valor estimado
                    </span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section
          className="demo-section"
          id="demonstracao"
        >
          <div className="landing-container">
            <div className="section-heading demo-heading">
              <span className="section-kicker">
                Demonstração
              </span>

              <h2>
                Veja o Bot WhatsApp
                <span> funcionando no WhatsApp.</span>
              </h2>

              <p>
                Diferentes situações reais de uma conversa
                entre cliente e empresa.
              </p>
            </div>

            <div className="scenario-layout">
              <div className="scenario-info">
                <div className="scenario-number">
                  {String(activeScenario + 1).padStart(2, '0')}
                </div>

                <span className="scenario-kicker">
                  <Icon
                    name={scenarios[activeScenario].icon}
                    size={17}
                  />

                  {scenarios[activeScenario].label}
                </span>

                <h3>
                  {scenarios[activeScenario].title}
                </h3>

                <p>
                  {scenarios[activeScenario].description}
                </p>

                <div className="scenario-list">
                  {scenarios.map((scenario, index) => (
                    <button
                      key={scenario.id}
                      className={
                        index === activeScenario
                          ? 'active'
                          : ''
                      }
                      onClick={() =>
                        setActiveScenario(index)
                      }
                    >
                      <span className="scenario-list-icon">
                        <Icon
                          name={scenario.icon}
                          size={16}
                        />
                      </span>

                      <span>{scenario.label}</span>

                      {index === activeScenario && (
                        <Icon name="arrow" size={15} />
                      )}
                    </button>
                  ))}
                </div>

                <div className="scenario-controls">
                  <button
                    onClick={previousScenario}
                    aria-label="Demonstração anterior"
                  >
                    ←
                  </button>

                  <span>
                    {activeScenario + 1} /{' '}
                    {scenarios.length}
                  </span>

                  <button
                    onClick={nextScenario}
                    aria-label="Próxima demonstração"
                  >
                    →
                  </button>
                </div>
              </div>

              <div
                className="scenario-phone-area"
                ref={scenarioRef}
              >
                <div className="scenario-phone-shadow" />

                <PhoneMockup
                  scenario={scenarios[activeScenario]}
                />
              </div>
            </div>
          </div>
        </section>

        <section
          className="how-section"
          id="como-funciona"
        >
          <div className="landing-container">
            <div className="section-heading">
              <span className="section-kicker">
                Como funciona
              </span>

              <h2>
                Comece a automatizar
                <span> em poucos passos.</span>
              </h2>

              <p>
                Configure sua empresa, conecte o WhatsApp e
                deixe o Bot WhatsApp cuidar das conversas.
              </p>
            </div>

            <div className="steps-grid">
              {steps.map((step, index) => (
                <article
                  key={step.id}
                  className={`step-card ${
                    activeStep === index ? 'active' : ''
                  }`}
                  onClick={() => setActiveStep(index)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (
                      event.key === 'Enter' ||
                      event.key === ' '
                    ) {
                      event.preventDefault();
                      setActiveStep(index);
                    }
                  }}
                >
                  <div className="step-number">
                    {String(step.id).padStart(2, '0')}
                  </div>

                  <div className="step-icon">
                    <Icon name={step.icon} size={25} />
                  </div>

                  <h3>{step.title}</h3>

                  <p>{step.description}</p>
                </article>
              ))}
            </div>

            <div className="connection-panel">
              <div className="connection-copy">
                <span className="connection-kicker">
                  <Icon name="qr" size={17} />
                  Conexão simples
                </span>

                <h3>
                  Seu WhatsApp conectado
                  <span> à sua operação.</span>
                </h3>

                <p>
                  O Bot WhatsApp foi pensado para tornar a
                  conexão e o gerenciamento do atendimento
                  simples para empresas de diferentes tamanhos.
                </p>

                <div className="connection-checks">
                  <span>
                    <Icon name="check" size={16} />
                    Conexão por QR Code
                  </span>

                  <span>
                    <Icon name="check" size={16} />
                    Conexão através de número de telefone
                  </span>

                  <span>
                    <Icon name="check" size={16} />
                    Sessão acompanhada pelo painel
                  </span>

                  <span>
                    <Icon name="check" size={16} />
                    Controle por empresa
                  </span>
                </div>
              </div>

              <div className="connection-visual">
                <div className="connection-methods">
                  <div className="connection-method connection-method-active">
                    <div className="connection-method-header">
                      <div className="connection-method-icon">
                        <Icon name="qr" size={20} />
                      </div>

                      <div>
                        <strong>
                          Conexão por QR Code
                        </strong>

                        <span>
                          Leia o QR Code pelo whatsApp
                        </span>
                      </div>
                    </div>

                    <div className="qr-frame">
                      <img
                        src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=Bot%20WhatsApp%20-%20Conexao%20WhatsApp"
                        alt="QR Code demonstrativo para conectar o WhatsApp"
                      />
                    </div>

                    <div className="qr-status">
                      <span />
                      Aponte a câmera do WhatsApp para conectar
                    </div>
                  </div>

                  <div className="connection-method">
                    <div className="connection-method-header">
                      <div className="connection-method-icon">
                        <Icon
                          name="smartphone"
                          size={20}
                        />
                      </div>

                      <div>
                        <strong>
                          Conexão por número
                        </strong>

                        <span>
                          Use um código de emparelhamento
                        </span>
                      </div>
                    </div>

                    <div className="pairing-code">
                      <strong>ABCD-1234</strong>
                    </div>

                    <p>
                      Também é possível conectar o WhatsApp
                      através do número de telefone, utilizando
                      um código de emparelhamento.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="landing-container">
            <div className="dashboard-heading-row">
              <div className="section-heading dashboard-heading">
                <span className="section-kicker">
                  Seu painel
                </span>

                <h2>
                  Tudo que acontece na empresa,
                  <span> em uma única visão.</span>
                </h2>

                <p>
                  Aqui você poderá visualizar as capturas reais
                  do dashboard do seu SaaS.
                </p>
              </div>

              <div className="dashboard-controls">
                <button
                  onClick={() => scrollDashboard(-1)}
                  aria-label="Dashboards anteriores"
                >
                  ←
                </button>

                <button
                  onClick={() => scrollDashboard(1)}
                  aria-label="Próximos dashboards"
                >
                  →
                </button>
              </div>
            </div>

            <div
              className="dashboard-scroll"
              ref={dashboardRef}
            >
              {dashboardItems.map((item) => (
                <DashboardMockup
                  item={item}
                  key={item.id}
                />
              ))}
            </div>

            <div className="dashboard-note">
              <Icon name="image" size={17} />

              <span>
                Coloque suas imagens reais em{' '}
                <strong>public/landing/</strong> usando os
                nomes dashboard-01.png até dashboard-08.png.
              </span>
            </div>
          </div>
        </section>

        <section className="multi-company-section">
          <div className="landing-container">
            <div className="multi-company-grid">
              <div className="multi-company-copy">
                <span className="section-kicker">
                  Multiempresa
                </span>

                <h2>
                  Uma plataforma.
                  <span> Várias empresas.</span>
                </h2>

                <p>
                  Cada empresa possui seus próprios produtos,
                  clientes, pedidos, informações e configurações.
                  A operação de uma empresa não interfere na
                  outra.
                </p>

                <div className="multi-company-points">
                  <div>
                    <FeatureIcon name="users" />

                    <span>
                      <strong>Dados separados</strong>
                      Cada empresa trabalha com seu próprio
                      ambiente.
                    </span>
                  </div>

                  <div>
                    <FeatureIcon name="settings" />

                    <span>
                      <strong>Configurações próprias</strong>
                      Cada negócio define sua experiência.
                    </span>
                  </div>

                  <div>
                    <FeatureIcon name="chart" />

                    <span>
                      <strong>Visão individual</strong>
                      Pedidos e clientes ficam organizados por
                      empresa.
                    </span>
                  </div>
                </div>
              </div>

              <div className="multi-company-visual">
                <div className="company-window">
                  <div className="company-window-top">
                    <div className="company-logo-small">
                      CB
                    </div>

                    <div>
                      <strong>
                        Restaurante Coma Bem
                      </strong>

                      <span>Empresa ativa</span>
                    </div>

                    <span className="company-online">
                      <i />
                      Online
                    </span>
                  </div>

                  <div className="company-dashboard">
                    <div className="company-dashboard-stat">
                      <Icon name="clipboard" size={19} />

                      <span>Pedidos hoje</span>

                      <strong>24</strong>
                    </div>

                    <div className="company-dashboard-stat">
                      <Icon name="users" size={19} />

                      <span>Clientes</span>

                      <strong>186</strong>
                    </div>

                    <div className="company-dashboard-stat">
                      <Icon name="dollar" size={19} />

                      <span>Estimado</span>

                      <strong>18.450 MT</strong>
                    </div>

                    <div className="company-dashboard-stat">
                      <Icon name="box" size={19} />

                      <span>Produtos</span>

                      <strong>32</strong>
                    </div>
                  </div>

                  <div className="company-orders">
                    <div className="company-orders-title">
                      <strong>Pedidos recentes</strong>

                      <span>Ver todos</span>
                    </div>

                    <div className="company-order-row">
                      <span className="order-avatar">
                        AM
                      </span>

                      <div>
                        <strong>Pedido #1024</strong>
                        <span>Hoje • 10:42</span>
                      </div>

                      <b>950 MT</b>
                    </div>

                    <div className="company-order-row">
                      <span className="order-avatar">
                        JS
                      </span>

                      <div>
                        <strong>Pedido #1023</strong>
                        <span>Hoje • 10:31</span>
                      </div>

                      <b>1.250 MT</b>
                    </div>

                    <div className="company-order-row">
                      <span className="order-avatar">
                        MC
                      </span>

                      <div>
                        <strong>Pedido #1022</strong>
                        <span>Hoje • 09:58</span>
                      </div>

                      <b>700 MT</b>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="cta-section">
          <div className="cta-glow" />

          <div className="landing-container cta-content">
            <div className="cta-icon">
              <Icon name="message" size={30} />
            </div>

            <span className="section-kicker">
              Pronto para começar?
            </span>

            <h2>
              Deixe seu WhatsApp
              <span> trabalhar pela sua empresa.</span>
            </h2>

            <p>
              Crie sua empresa, configure seu atendimento e
              comece a organizar suas conversas e pedidos.
            </p>

            <div className="cta-buttons">
              <button
                className="primary-button"
                onClick={() => {
                  window.location.href = '/cadastro';
                }}
              >
                Começar agora
                <Icon name="arrow" size={18} />
              </button>

              <button
                className="cta-link"
                onClick={() =>
                  scrollToSection('demonstracao')
                }
              >
                Ver demonstração
                <Icon name="arrow" size={17} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container footer-main">
          <div className="footer-brand">
            <button
              className="landing-logo"
              onClick={() => scrollToSection('inicio')}
            >
              <span className="logo-image-wrap">
                <img
                  src="/logo.png"
                  alt="Bot WhatsApp"
                />
              </span>

              <span className="logo-text">
                <strong>Bot</strong>
                <b>WhatsApp</b>
              </span>
            </button>

            <p>
              Automação de atendimento e pedidos para empresas
              que querem crescer usando o WhatsApp.
            </p>
          </div>

          <div className="footer-column">
            <strong>Produto</strong>

            <button
              onClick={() =>
                scrollToSection('funcionalidades')
              }
            >
              Funcionalidades
            </button>

            <button
              onClick={() =>
                scrollToSection('demonstracao')
              }
            >
              Demonstração
            </button>

            <button
              onClick={() =>
                scrollToSection('como-funciona')
              }
            >
              Como funciona
            </button>
          </div>

          <div className="footer-column">
            <strong>Empresa</strong>

            <button
              onClick={() => scrollToSection('inicio')}
            >
              Sobre
            </button>

            <button
              onClick={() =>
                scrollToSection('funcionalidades')
              }
            >
              Recursos
            </button>

            <button
              onClick={() =>
                scrollToSection('demonstracao')
              }
            >
              WhatsApp
            </button>
          </div>

          <div className="footer-column">
            <strong>Acesso</strong>

            <button
              onClick={() => {
                window.location.href = '/login';
              }}
            >
              Entrar
            </button>

            <button
              onClick={() => {
                window.location.href = '/cadastro';
              }}
            >
              Criar conta
            </button>
          </div>
        </div>

        <div className="landing-container footer-bottom">
          <span>
            © {new Date().getFullYear()} Bot WhatsApp. Todos os
            direitos reservados.
          </span>

          <span className="footer-location">
            <Icon name="globe" size={15} />
            Atendimento via WhatsApp
          </span>
        </div>
      </footer>
    </div>
  );
}