document.addEventListener('DOMContentLoaded', function () {
  var burger = document.querySelector('.burger');
  var nav = document.querySelector('.site-nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
    });
  }
  var box = document.querySelector('.filters-box');
  if (box && window.innerWidth <= 768) { box.removeAttribute('open'); }
  var tabs = document.querySelectorAll('.tabs a[data-filter]');
  var works = document.querySelectorAll('#works .card');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function (e) {
      e.preventDefault();
      tabs.forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      var filter = tab.getAttribute('data-filter');
      works.forEach(function (card) {
        card.style.display = (filter === 'all' || card.getAttribute('data-cat') === filter) ? '' : 'none';
      });
    });
  });
  var callBtn = document.getElementById('callBtn');
  if (callBtn) {
    callBtn.addEventListener('click', function () {
      var phone = document.getElementById('c-phone');
      var msg = callBtn.closest('form').querySelector('.form-msg');
      if (phone.value.trim() === '') {
        msg.textContent = 'Вкажіть номер телефону, і ми вам передзвонимо.';
        msg.classList.add('error');
        phone.focus();
      } else {
        msg.classList.remove('error');
        var data = new FormData();
        data.append('name', document.getElementById('c-name').value);
        data.append('phone', phone.value.trim());
        fetch('api/callback.php', { method: 'POST', body: data })
          .then(function (response) { return response.json(); })
          .then(function (result) {
            msg.textContent = result.message;
            msg.classList.toggle('error', !result.ok);
          })
          .catch(function () {
            msg.textContent = 'Не вдалося надіслати дані. Спробуйте пізніше.';
            msg.classList.add('error');
          });
      }
    });
  }
  var showMore = document.getElementById('showMore');
  var moreInfo = document.getElementById('moreInfo');
  if (showMore && moreInfo) {
    showMore.addEventListener('click', function () {
      moreInfo.hidden = !moreInfo.hidden;
      showMore.textContent = moreInfo.hidden ? 'Показати подробиці' : 'Приховати подробиці';
      showMore.setAttribute('aria-expanded', !moreInfo.hidden);
    });
  }

  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  document.querySelectorAll('form[data-demo]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('.form-msg');
      form.querySelectorAll('input[type="email"]').forEach(function (input) {
        var bad = input.value !== '' && !emailRegex.test(input.value);
        input.setCustomValidity(bad ? 'Введіть коректну адресу, наприклад name@example.com' : '');
      });
      if (!form.checkValidity()) {
        msg.textContent = 'Перевірте правильність заповнення полів.';
        msg.classList.add('error');
        form.reportValidity();
        return;
      }
      msg.classList.remove('error');
      var data = new FormData(form);
      data.delete('files');
      fetch(form.action, { method: 'POST', body: data })
        .then(function (response) { return response.json(); })
        .then(function (result) {
          msg.textContent = result.message;
          msg.classList.toggle('error', !result.ok);
          if (result.ok) { form.reset(); }
        })
        .catch(function () {
          msg.textContent = 'Не вдалося надіслати дані. Спробуйте пізніше.';
          msg.classList.add('error');
        });
    });
  });
});

document.addEventListener('error', function (e) {
  var img = e.target;
  if (img.tagName === 'IMG' && img.classList.contains('photo') && img.src.indexOf('placeholder') === -1) {
    img.src = img.classList.contains('avatar') ? 'img/logo.svg' : 'img/placeholder.svg';
  }
}, true);
