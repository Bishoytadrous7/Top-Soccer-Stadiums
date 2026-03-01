import express from 'express';
import { stadiums } from './src/data/stadiums.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static('public'));

const pageShell = ({ title, description = '', body }) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <link
      rel="stylesheet"
      href="https://cdn.jsdelivr.net/npm/@picocss/pico@2/css/pico.min.css"
    />
    <style>
      :root {
        --pico-background-color: #f5f2ea;
        --pico-color: #2f3c3c;
        --pico-muted-color: #5e6d6d;
        --pico-card-background-color: #fffdf8;
        --pico-card-border-color: #d9e1d7;
        --pico-primary: #2f6f67;
        --pico-primary-hover: #275d56;
        --pico-primary-focus: rgba(47, 111, 103, 0.25);
        --pico-primary-inverse: #f6fffd;
      }

      body {
        background: linear-gradient(180deg, #f5f2ea 0%, #ebe7de 100%);
      }

      main.container {
        padding-top: 1.5rem;
        padding-bottom: 2.5rem;
      }

      .hero {
        background: linear-gradient(140deg, #2f6f67 0%, #2d5b56 100%);
        color: #f3fbf9;
        border-radius: 1rem;
        padding: 1.5rem;
        margin-bottom: 1.25rem;
      }

      .hero p {
        margin-bottom: 0;
        color: #d3ebe6;
      }

      #stadium-list {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1rem;
      }

      .stadium-card {
        margin-bottom: 0;
        height: 100%;
      }

      .stadium-card img {
        width: 100%;
        height: 170px;
        object-fit: cover;
        border-radius: 0.5rem;
      }

      .meta-list {
        margin: 0.75rem 0;
      }

      .meta-list p {
        margin: 0.25rem 0;
        font-size: 0.95rem;
      }

      .detail-layout {
        display: grid;
        grid-template-columns: 1.4fr 1fr;
        gap: 1rem;
      }

      .detail-layout img {
        width: 100%;
        max-height: 420px;
        object-fit: cover;
        border-radius: 0.75rem;
      }

      .detail-info dt {
        color: #475569;
        font-size: 0.85rem;
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }

      .detail-info dd {
        margin-bottom: 0.8rem;
      }

      @media (max-width: 980px) {
        #stadium-list {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .detail-layout {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 640px) {
        #stadium-list {
          grid-template-columns: 1fr;
        }
      }
    </style>
  </head>
  <body>
    <main class="container">
      ${body}
    </main>
    <script src="/main.js" defer></script>
  </body>
</html>`;

const listMarkup = () => {
  const cards = stadiums
    .map(
      (stadium) => `
      <article class="stadium-card" data-filter="${stadium.name.toLowerCase()} ${stadium.city.toLowerCase()} ${stadium.country.toLowerCase()} ${stadium.homeClub.toLowerCase()}">
        <img src="${stadium.image}" alt="${stadium.name}" loading="lazy" />
        <h4>${stadium.name}</h4>
        <div class="meta-list">
          <p><strong>Location:</strong> ${stadium.city}, ${stadium.country}</p>
          <p><strong>Home Club:</strong> ${stadium.homeClub}</p>
          <p><strong>Capacity:</strong> ${stadium.capacity.toLocaleString()}</p>
        </div>
        <a href="/stadiums/${stadium.slug}" role="button" class="contrast">View details</a>
      </article>
    `,
    )
    .join('');

  return pageShell({
    title: 'Top Soccer Stadiums',
    description: 'A list of the top soccer stadiums around the world.',
    body: `
      <header class="hero">
        <h1>Top Soccer Stadiums</h1>
        <p>Explore iconic football venues and open any stadium for full details.</p>
      </header>

      <article>
        <label for="search">Search by name, city, country, or club</label>
        <input id="search" type="search" placeholder="Try: Madrid or Liverpool" />
      </article>

      <section id="stadium-list">
        ${cards}
      </section>
    `,
  });
};

const detailMarkup = (stadium) =>
  pageShell({
    title: `${stadium.name} | Top Soccer Stadiums`,
    description: stadium.description,
    body: `
      <nav aria-label="breadcrumb">
        <ul>
          <li><a href="/">All Stadiums</a></li>
          <li>${stadium.name}</li>
        </ul>
      </nav>

      <article class="hero">
        <h1>${stadium.name}</h1>
        <p>${stadium.description}</p>
      </article>

      <section class="detail-layout">
        <article>
          <img src="${stadium.image}" alt="${stadium.name}" />
        </article>

        <article class="detail-info">
          <h3>Stadium Details</h3>
          <dl>
            <dt>City</dt><dd>${stadium.city}</dd>
            <dt>Country</dt><dd>${stadium.country}</dd>
            <dt>Home Club</dt><dd>${stadium.homeClub}</dd>
            <dt>Capacity</dt><dd>${stadium.capacity.toLocaleString()}</dd>
            <dt>Opened</dt><dd>${stadium.opened}</dd>
            <dt>Nickname</dt><dd>${stadium.nickname}</dd>
            <dt>Notable Match</dt><dd>${stadium.notableMatch}</dd>
          </dl>
          <a href="/" role="button">Back to list</a>
        </article>
      </section>
    `,
  });

const notFoundMarkup = () =>
  pageShell({
    title: '404 | Top Soccer Stadiums',
    body: `
      <article>
        <h1>404: Stadium Not Found</h1>
        <p>We could not find the page you requested.</p>
        <a href="/" role="button">Return to home</a>
      </article>
    `,
  });

app.get('/', (_req, res) => {
  res.send(listMarkup());
});

app.get('/stadiums/:slug', (req, res, next) => {
  const stadium = stadiums.find((item) => item.slug === req.params.slug);

  if (!stadium) {
    next();
    return;
  }

  res.send(detailMarkup(stadium));
});

app.use((_req, res) => {
  res.status(404).send(notFoundMarkup());
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
