const shopHeader = document.querySelector('.sticky-header');

function updateHeaderSize() {
  if (window.scrollY > 80) {
    shopHeader.classList.add('compact');
  } else if (window.scrollY < 24) {
    shopHeader.classList.remove('compact');
  }
}

window.addEventListener('scroll', updateHeaderSize, { passive: true });
window.addEventListener('pageshow', updateHeaderSize);
updateHeaderSize();
