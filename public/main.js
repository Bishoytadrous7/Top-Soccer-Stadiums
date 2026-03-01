const searchInput = document.querySelector('#search');
const cards = [...document.querySelectorAll('.stadium-card')];

if (searchInput && cards.length) {
  searchInput.addEventListener('input', (event) => {
    const term = event.target.value.trim().toLowerCase();

    for (const card of cards) {
      const searchableText = card.dataset.filter || '';
      const shouldShow = searchableText.includes(term);
      card.hidden = !shouldShow;
    }
  });
}
