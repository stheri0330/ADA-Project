
const options = document.querySelectorAll(".option");
const nextButton = document.getElementById("next-button");

const otherButton = document.getElementById("other-button");
const otherContainer = document.getElementById("other-container");
const otherInput = document.getElementById("other-input");

const maxChoices = 3;

// Option buttons
options.forEach(function(button) {

    button.addEventListener("click", function() {

        const selected = document.querySelectorAll(".option.selected");

        if (button.classList.contains("selected")) {
            button.classList.remove("selected");
        }
        else if (selected.length < maxChoices) {
            button.classList.add("selected");
        }
        else {
            alert("You can only select up to 3 options.");
            return;
        }

        // Others input
        if (button === otherButton) {

            if (button.classList.contains("selected")) {
                otherContainer.hidden = false;
                otherInput.focus();
            }
            else {
                otherContainer.hidden = true;
                otherInput.value = "";
            }
        }
    });
});

// Next button
nextButton.addEventListener("click", function() {

    const selected = document.querySelectorAll(".option.selected");
    const answers = [];

    selected.forEach(function(button) {

        if (button === otherButton) {
            answers.push(otherInput.value.trim() || "Others");
        }
        else {
            answers.push(button.textContent.trim());
        }
    });

    sessionStorage.setItem(
        "interestedFields",
        JSON.stringify(answers)
    );

    window.location.href = "survey 2.html";
});

