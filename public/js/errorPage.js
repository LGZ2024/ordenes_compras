;(function () {
  document.getElementById('error-back')?.addEventListener('click', (event) => {
    event.preventDefault()
    history.back()
  })
})()
