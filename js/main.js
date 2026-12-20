'use strict';

const buttonAuth = document.querySelector('.button-auth');
const modalAuth = document.querySelector('.modal-auth');
const closeAuth = document.querySelector('.close-auth');
const logInForm = document.querySelector('#logInForm');
const loginInput = document.querySelector('#login');
const passwordInput = document.querySelector('#password');
const userName = document.querySelector('.user-name');
const buttonOut = document.querySelector('.button-out');
const cardsRestaurants = document.querySelector('.cards-restaurants');
const containerPromo = document.querySelector('.container-promo');
const restaurants = document.querySelector('.restaurants');
const menu = document.querySelector('.menu');
const logo = document.querySelector('.logo');
const cardsMenu = document.querySelector('.cards-menu');
const restaurantTitle = document.querySelector('.restaurant-title');
const rating = document.querySelector('.rating');
const minPrice = document.querySelector('.price');
const category = document.querySelector('.category');
const inputSearch = document.querySelector('.input-search');
const cartButton = document.querySelector('#cart-button');
const modal = document.querySelector('.modal-cart');
const close = document.querySelector('.close');
const modalBody = document.querySelector('.modal-body');
const modalPrice = document.querySelector('.modal-pricetag');
const buttonClearCart = document.querySelector('.clear-cart');

const cart = JSON.parse(localStorage.getItem('deliveryCart')) || [];

function saveCart() {
  localStorage.setItem('deliveryCart', JSON.stringify(cart));
}

let login = localStorage.getItem('nameParametr');

const getData = async function (url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Помилка за адресою ${url}, статус помилки ${response.status}!`);
  }

  return await response.json();
};

function toggleModal() {
  modal.classList.toggle('is-open');
}

function toggleModalAuth() {
  modalAuth.classList.toggle('is-open');
  loginInput.style.borderColor = '';
  passwordInput.style.borderColor = '';

  if (modalAuth.classList.contains('is-open')) {
    disableScroll();
  } else {
    enableScroll();
  }
}

function authorized() {
  console.log('Авторизовано');

  userName.textContent = login;
  userName.style.display = 'inline';

  buttonAuth.style.display = 'none';
  buttonOut.style.display = 'block';
  cartButton.style.display = 'flex';

  buttonOut.addEventListener('click', logOut);
}

function logOut() {
  login = null;
  localStorage.removeItem('nameParametr');

  buttonAuth.style.display = '';
  userName.style.display = '';
  buttonOut.style.display = '';
  cartButton.style.display = '';
  userName.textContent = '';

  buttonOut.removeEventListener('click', logOut);

  checkAuth();
}

function notAuthorized() {
  console.log('Не авторизовано');

  function logIn(event) {
    event.preventDefault();

    if (loginInput.value.trim() && passwordInput.value.trim()) {
      login = loginInput.value.trim();

      localStorage.setItem('nameParametr', login);

      toggleModalAuth();

      buttonAuth.removeEventListener('click', toggleModalAuth);
      closeAuth.removeEventListener('click', toggleModalAuth);
      logInForm.removeEventListener('submit', logIn);

      logInForm.reset();

      checkAuth();
    } else {
      if (!loginInput.value.trim()) {
        loginInput.style.borderColor = 'red';
        loginInput.value = '';
      } else {
        loginInput.style.borderColor = '';
      }

      if (!passwordInput.value.trim()) {
        passwordInput.style.borderColor = 'red';
        passwordInput.value = '';
      } else {
        passwordInput.style.borderColor = '';
      }
    }
  }

  buttonAuth.addEventListener('click', toggleModalAuth);
  closeAuth.addEventListener('click', toggleModalAuth);
  logInForm.addEventListener('submit', logIn);
}

modalAuth.addEventListener('click', function (event) {
  if (event.target.classList.contains('is-open')) {
    toggleModalAuth();
  }
});

function checkAuth() {
  if (login) {
    authorized();
  } else {
    notAuthorized();
  }
}

function createCardRestaurant({
  image,
  kitchen,
  name,
  price,
  products,
  stars,
  time_of_delivery: timeOfDelivery
}) {
  const card = `
    <a class="card card-restaurant"
      data-products="${products}"
      data-info="${[name, price, stars, kitchen]}">
      <img src="${image}" alt="image" class="card-image" />
      <div class="card-text">
        <div class="card-heading">
          <h3 class="card-title">${name}</h3>
          <span class="card-tag tag">${timeOfDelivery} хв</span>
        </div>
        <div class="card-info">
          <div class="rating">${stars}</div>
          <div class="price">Від ${price} ₴</div>
          <div class="category">${kitchen}</div>
        </div>
      </div>
    </a>
  `;

  cardsRestaurants.insertAdjacentHTML('beforeend', card);
}

function createCardGood({ description, id, image, name, price }) {
  const card = document.createElement('div');
  card.className = 'card';

  card.insertAdjacentHTML('beforeend', `
    <img src="${image}" alt="${name}" class="card-image" />
    <div class="card-text">
      <div class="card-heading">
        <h3 class="card-title card-title-reg">${name}</h3>
      </div>
      <div class="card-info">
        <div class="ingredients">${description}</div>
      </div>
      <div class="card-buttons">
        <button class="button button-primary button-add-cart" id="${id}">
          <span class="button-card-text">У кошик</span>
          <span class="button-cart-svg"></span>
        </button>
        <strong class="card-price card-price-bold">${price} ₴</strong>
      </div>
    </div>
  `);

  cardsMenu.insertAdjacentElement('beforeend', card);
}

function openGoods(event) {
  const target = event.target;
  const restaurant = target.closest('.card-restaurant');

  if (restaurant) {
    if (login) {
      const info = restaurant.dataset.info.split(',');
      const [name, price, stars, kitchen] = info;

      cardsMenu.textContent = '';
      containerPromo.classList.add('hide');
      restaurants.classList.add('hide');
      menu.classList.remove('hide');

      restaurantTitle.textContent = name;
      rating.textContent = stars;
      minPrice.textContent = `Від ${price} ₴`;
      category.textContent = kitchen;

      getData(`./db/${restaurant.dataset.products}`).then(function (data) {
        data.forEach(createCardGood);
      });
    } else {
      toggleModalAuth();
    }
  }
}

function addToCart(event) {
  const target = event.target;
  const buttonAddToCart = target.closest('.button-add-cart');

  if (buttonAddToCart) {
    const card = target.closest('.card');
    const title = card.querySelector('.card-title-reg').textContent;
    const cost = card.querySelector('.card-price').textContent;
    const id = buttonAddToCart.id;

    const food = cart.find(function (item) {
      return item.id === id;
    });

    if (food) {
      food.count += 1;
    } else {
      cart.push({
        id: id,
        title: title,
        cost: cost,
        count: 1
      });
    }

    saveCart();
  }
}

function renderCart() {
  modalBody.textContent = '';

  cart.forEach(function ({ id, title, cost, count }) {
    const itemCart = `
      <div class="food-row">
        <span class="food-name">${title}</span>
        <strong class="food-price">${cost}</strong>
        <div class="food-counter">
          <button class="counter-button counter-minus" data-id="${id}">-</button>
          <span class="counter">${count}</span>
          <button class="counter-button counter-plus" data-id="${id}">+</button>
        </div>
      </div>
    `;

    modalBody.insertAdjacentHTML('afterbegin', itemCart);
  });

  const totalPrice = cart.reduce(function (result, item) {
    return result + parseFloat(item.cost) * item.count;
  }, 0);

  modalPrice.textContent = totalPrice + ' ₴';
}

function changeCount(event) {
  const target = event.target;

  if (target.classList.contains('counter-button')) {
    const food = cart.find(function (item) {
      return item.id === target.dataset.id;
    });

    if (target.classList.contains('counter-minus')) {
      food.count--;
      if (food.count === 0) {
        cart.splice(cart.indexOf(food), 1);
      }
    }

    if (target.classList.contains('counter-plus')) {
      food.count++;
    }

    saveCart();
    renderCart();
  }
}

function init() {
  getData('./db/partners.json').then(function (data) {
    data.forEach(createCardRestaurant);
  });

  cartButton.addEventListener('click', function () {
    renderCart();
    toggleModal();
  });

  close.addEventListener('click', toggleModal);

  modal.addEventListener('click', function (event) {
    if (event.target.classList.contains('is-open')) {
      toggleModal();
    }
  });

  buttonClearCart.addEventListener('click', function () {
    cart.length = 0;
    saveCart();
    renderCart();
  });

  modalBody.addEventListener('click', changeCount);

  cardsMenu.addEventListener('click', addToCart);

  cardsRestaurants.addEventListener('click', openGoods);

  logo.addEventListener('click', function () {
    containerPromo.classList.remove('hide');
    restaurants.classList.remove('hide');
    menu.classList.add('hide');
  });

  inputSearch.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      const target = event.target;
      const value = target.value.toLowerCase().trim();

      if (!value) {
        target.style.backgroundColor = 'tomato';
        target.value = '';
        setTimeout(function () {
          target.style.backgroundColor = '';
        }, 1500);
        return;
      }

      target.value = '';

      const goods = [];

      getData('./db/partners.json').then(function (data) {
        const products = data.map(function (item) {
          return item.products;
        });

        products.forEach(function (link) {
          getData(`./db/${link}`)
            .then(function (data) {
              goods.push(...data);

              const searchGoods = goods.filter(function (item) {
                return item.name.toLowerCase().includes(value);
              });

              cardsMenu.textContent = '';
              containerPromo.classList.add('hide');
              restaurants.classList.add('hide');
              menu.classList.remove('hide');

              restaurantTitle.textContent = 'Результат пошуку';
              rating.textContent = '';
              minPrice.textContent = '';
              category.textContent = '';

              return searchGoods;
            })
            .then(function (data) {
              if (data.length === 0) {
                cardsMenu.textContent = 'За вашим запитом нічого не знайдено.';
              } else {
                data.forEach(createCardGood);
              }
            });
        });
      });
    }
  });

  checkAuth();
}

init();