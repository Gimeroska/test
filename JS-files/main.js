const html = document.querySelector(".html")
const buttonTheme = document.querySelector(".button-theme")
const showMoreButton = document.getElementById("show-more_button")
const moreInformation = document.querySelector(".more-information")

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

    buttonTheme.textContent = "☀ Светлая"
  } else {
    html.classList.remove("theme-dark")
    html.classList.add("theme-light")

    buttonTheme.textContent = "☾ Тёмная"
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