(() => {
  const form = document.getElementById('check-form');
  const boxes = [...form.querySelectorAll('input')];
  form.addEventListener('change', () => {
    const missing = boxes.filter(box => !box.checked);
    const have = boxes.length - missing.length;
    document.getElementById('check-title').textContent = have ? `You have ${have} of ${boxes.length}` : 'Tick what you have';
    document.getElementById('check-text').textContent = missing.length
      ? `Start here: ${missing[0].dataset.fix.toLowerCase()}.${missing.length > 1 ? ' One at a time is enough.' : ''}`
      : 'Your website gives visitors somewhere to go. Now check what happens after they get in touch.';
  });
  form.addEventListener('submit', event => event.preventDefault());
  document.getElementById('check-print').addEventListener('click', () => print());
})();
