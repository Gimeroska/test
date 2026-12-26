const html = document.querySelector(".html")

const buttonTheme = document.querySelector(".button-theme")

const showMoreButton = document.getElementById("show-more_button")
const moreInformation = document.querySelector(".more-information")

const navigationButton = document.querySelector(".nav-button")
const navigation = document.querySelector(".navigation")

const buttonAbout = document.querySelector(".button-about")
const buttonModalClose = document.querySelector(".close")
const modal = document.getElementById("about")

let oldText
function moreInfo(button, element) {
  if (element.classList.contains("visually-hidden")) {
    element.classList.remove("visually-hidden")

    oldText = button.textContent
    button.textContent = "скрыть"
  } else {
    element.classList.add("visually-hidden")
    button.textContent = oldText
  }
}

function swichTheme() {
  if (html.classList.contains("theme-light")) {
    html.classList.remove("theme-light")
    html.classList.add("theme-dark")

    buttonTheme.querySelector('use').setAttribute('href', '#sun');
  } else {
    html.classList.remove("theme-dark")
    html.classList.add("theme-light")

    buttonTheme.querySelector('use').setAttribute('href', '#moon');
  }
}

showMoreButton.addEventListener("click", () => {
  moreInfo(showMoreButton, moreInformation)
})

buttonTheme.addEventListener("click", () => {
  swichTheme()
})

/*скрол на саймй верх*/
document.getElementById("to-top").addEventListener("click", (e) => {
  e.preventDefault();
  window.scrollTo({ top: 0});
});

/*кнопка нафигации на узких устройствах*/
(() => {
  function toggle(open) {
    navigationButton.querySelector('use').setAttribute('href', open ? '#close' : '#bars');
    navigationButton.classList.toggle("open")

    navigation.classList.toggle("nav-open", open)
    navigation.classList.toggle("block", open)
  }

  navigationButton.addEventListener('click', () => {
    toggle(!navigationButton.classList.contains('open'))
  })
})()

/* модальное окно */
buttonAbout.addEventListener("click", () => {
  modal.showModal()
  document.documentElement.style.overflow = "hidden";
})

buttonModalClose.addEventListener("click", () => {
  modal.close()
  document.documentElement.style.overflow = "";
})

modal.addEventListener("close", () => {
  document.documentElement.style.overflow = "";
});

//modal.addEventListener("click", (e) => { закрытие при нажатии на фон
//  if (e.target === modal) {
//    modal.close()
//    document.documentElement.style.overflow = "";
//  }
//})