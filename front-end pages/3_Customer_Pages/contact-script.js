function toggleTheme() {
    const isDark = document.body.classList.toggle("dark");
    localStorage.setItem("userTheme", isDark ? "on" : "off");
}
window.onload = function() {
    if (localStorage.getItem('userTheme') === 'on') {
        document.body.classList.add('dark');
    }
};

document.getElementById('contactForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('name').value;
    alert("Thank you, " + name + "! Your message has been sent successfully.");
    this.reset();
});