var ukrLower = "абвгґдеєжзиіїйклмнопрстуфхцчшщьюя";
var ukrUpper = "АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ";
var latLower = "abcdefghijklmnopqrstuvwxyz";
var latUpper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function shiftCharInAlphabet(ch, alphabet, shift) {
    var idx = alphabet.indexOf(ch);
    if (idx === -1) {
        return null;
    }
    var len = alphabet.length;
    var newIdx = (idx + shift) % len;
    if (newIdx < 0) {
        newIdx += len;
    }
    return alphabet.charAt(newIdx);
}

function caesarProcess(text, shift) {
    var result = "";
    for (var i = 0; i < text.length; i++) {
        var ch = text.charAt(i);
        var resChar = shiftCharInAlphabet(ch, ukrLower, shift);
        if (resChar === null) {
            resChar = shiftCharInAlphabet(ch, ukrUpper, shift);
        }
        if (resChar === null) {
            resChar = shiftCharInAlphabet(ch, latLower, shift);
        }
        if (resChar === null) {
            resChar = shiftCharInAlphabet(ch, latUpper, shift);
        }
        if (resChar === null) {
            resChar = ch;
        }
        result = result + resChar;
    }
    return result;
}

function getShiftValue() {
    var val = parseInt(document.getElementById("shiftKey").value, 10);
    if (isNaN(val)) {
        return 0;
    }
    return val;
}

function runEncrypt() {
    var text = document.getElementById("inputText").value;
    var shift = getShiftValue();
    document.getElementById("outputText").value = caesarProcess(text, shift);
}

function runDecrypt() {
    var text = document.getElementById("inputText").value;
    var shift = getShiftValue();
    document.getElementById("outputText").value = caesarProcess(text, -shift);
}

function clearFields() {
    document.getElementById("inputText").value = "";
    document.getElementById("outputText").value = "";
    document.getElementById("shiftKey").value = "3";
}