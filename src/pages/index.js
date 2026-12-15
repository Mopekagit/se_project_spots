import { enableValidation, settings, resetValidation } from "../scripts/validation.js";
import "../pages/index.css";
import  Api  from "../utils/Api.js";
import { setButtonText } from "../utils/helpers";



const api = new Api(
  "https://around-api.en.tripleten-services.com/v1",
  {
    authorization: "d1dc55c5-787d-4aca-b249-18f241d3af91",
    "Content-Type": "application/json",
  }
);


api
  .getAppInfo().then(([cards, userInfo]) => {
    cards.forEach((item) => {
    const cardElement = getCardElement(item);
    cardsList.append(cardElement);
    });
    profileNameEl.textContent = userInfo.name;
    profileDescriptionEl.textContent = userInfo.about;
    
  })
  .catch(console.error);
  

// Edit profile modal elements
const editProfileBtn = document.querySelector(".profile__edit-btn");
const editProfileModal = document.querySelector("#edit-profile-modal");
const avatarModalBtn = document.querySelector(".profile__avatar-btn");
const editProfileCloseBtn = editProfileModal.querySelector(".modal__close-btn");
const editProfileForm = editProfileModal.querySelector(".modal__form");
const editProfileNameInput = editProfileModal.querySelector(
  "#profile-name-input",
);
const editProfileDescriptionInput = editProfileModal.querySelector(
  "#profile-description-input",
);

// New post modal elements
const newPostBtn = document.querySelector(".profile__add-btn");
const newPostModal = document.querySelector("#new-post-modal");
const newPostForm = newPostModal.querySelector(".modal__form");
const newPostCloseBtn = newPostModal.querySelector(".modal__close-btn");
const newPostSubmitBtn = newPostForm.querySelector(".modal__submit-btn");

// Avatar modal elements
const avatarModal = document.querySelector("#avatar-modal");
const avatarForm = avatarModal.querySelector(".modal__form");
const avatarSubmitBtn = avatarModal.querySelector(".modal__submit-btn");
const avatarCloseBtn = avatarModal.querySelector(".modal__close-btn");
const avatarInput = avatarModal.querySelector("#profile-avatar-input");
const profileAvatarEl = document.querySelector(".profile__avatar");

//Delete form elements
const deleteModal = document.querySelector("#delete-modal");
const deleteForm = deleteModal.querySelector(".modal__form");
const deleteSubmitBtn = deleteForm.querySelector(".modal__delete-btn");
console.log("Delete button HTML:", deleteSubmitBtn.outerHTML);
console.log("Delete form HTML:", deleteForm.innerHTML);
const deleteCloseBtn = deleteModal.querySelector(".modal__card-close-btn");
const deleteCancelBtn = deleteModal.querySelector(".modal__cancel-btn");

//Profile elements
const profileNameEl = document.querySelector(".profile__name");
const profileDescriptionEl = document.querySelector(".profile__description");

// New post form elements
const newPostImageLink = document.querySelector(".card__image");
const newPostCaption = document.querySelector(".card__title");
const newPostImageLinkInput = newPostModal.querySelector("#card-image-input");
const newPostCaptionInput = newPostModal.querySelector("#card-caption-input");


// Preview modal elements
const previewModal = document.querySelector("#preview-modal");
const previewModalCloseBtn = previewModal.querySelector(".modal__close-btn");
const previewImageEl = previewModal.querySelector(".modal__image");
const previewCaptionEl = previewModal.querySelector(".modal__caption");

// Card elements


const cardTemplate = document
  .querySelector("#card-template")
  .content.querySelector(".card");
const cardsList = document.querySelector(".cards__list");

let selectedCard, selectedCardId;

const cardDeleteSubmit = (evt) => {
  evt.preventDefault();

  console.log("Delete handler running!");
  console.log("Selected card ID:", selectedCardId);

  setButtonText(deleteSubmitBtn, true, "Delete", "Deleting...");

  api
    .deleteCard(selectedCardId)
    .then(() => {
      selectedCard.remove();
      closeModal(deleteModal);
    })
    .catch(console.error)
    .finally(() => {
      setButtonText(deleteSubmitBtn, false, "Delete", "Deleting...");
    });
};

function handleLike(evt, id) {
    const isLiked = evt.target.classList.contains("card__like-button_active")
  api
  .changeLikeStatus(id, !isLiked)
  .then(() => {
    evt.target.classList.toggle("card__like-button_active")
  })
  .catch(console.error);
}

function getCardElement(data) {
  const cardElement = cardTemplate.cloneNode(true);
  const cardTitleEl = cardElement.querySelector(".card__title");
  const cardImageEl = cardElement.querySelector(".card__image");

  cardImageEl.src = data.link;
  cardImageEl.alt = data.name;
  cardTitleEl.textContent = data.name;

  const cardLikeBtnEl = cardElement.querySelector(".card__like-btn");
  cardLikeBtnEl.addEventListener("click", (evt) =>  {
    handleLike(evt,data._id);
    cardLikeBtnEl.classList.toggle("card__like-btn_active");

});


  const cardDeleteBtnEl = cardElement.querySelector(".card__delete-btn");
  cardDeleteBtnEl.addEventListener("click", () => {
    selectedCard = cardElement;
    selectedCardId = data._id;
    openModal(deleteModal);
  });

  cardImageEl.addEventListener("click", () => {
    previewImageEl.src = data.link;
    previewImageEl.alt = data.name;
    previewCaptionEl.textContent = data.name;
    openModal(previewModal);
  });

  const previewModalCloseBtn = previewModal.querySelector(
    ".modal__close-btn_type_preview",
  );

  return cardElement;
}

previewModalCloseBtn.addEventListener("click", function () {
  closeModal(previewModal);
});

function openModal(modal) {
  modal.classList.add("modal_is-opened");
}

function closeModal(modal) {
  modal.classList.remove("modal_is-opened");
}

function handleEditProfileSubmit(evt) {
  evt.preventDefault();

  const submitBtn = evt.submitter;
  setButtonText(submitBtn, true);

  api
  .editUserInfo({
    name: editProfileNameInput.value, 
    about: editProfileDescriptionInput.value})
  .then((data) => {
    profileNameEl.textContent = data.name;
    profileDescriptionEl.textContent = data.about;
  })
  .catch(console.error)
  .finally(()=> {
    setButtonText(submitBtn, false, "Save", "Saving...");

  });

  closeModal(editProfileModal);
}

// todo: implement loading text for all other form submissions

editProfileBtn.addEventListener("click", function () {
  editProfileNameInput.value = profileNameEl.textContent;
  editProfileDescriptionInput.value = profileDescriptionEl.textContent;
  resetValidation(
    editProfileForm,
    [editProfileNameInput, editProfileDescriptionInput],
    settings,
  );
  openModal(editProfileModal);
});

editProfileCloseBtn.addEventListener("click", function () {
  closeModal(editProfileModal);
});

newPostBtn.addEventListener("click", function () {
  openModal(newPostModal);
});

newPostCloseBtn.addEventListener("click", function () {
  resetValidation(
    newPostForm,
    [newPostCaptionInput, newPostImageLinkInput],
    settings,
  );
  closeModal(newPostModal);
});

const modalAltClose = document.querySelectorAll(".modal");
modalAltClose.forEach((modal) => {
  modal.addEventListener("click", function (evt) {
    if (evt.target.classList.contains("modal")) {
      closeModal(modal);
    }
  });
});

const modalEscClose = document.querySelectorAll(".modal");
modalEscClose.forEach((modal) => {
  document.addEventListener("keydown", function (evt) {
    if (evt.key === "Escape") {
      closeModal(modal);
    }
  });
});

editProfileForm.addEventListener("submit", handleEditProfileSubmit);

avatarModalBtn.addEventListener("click", function () {
  openModal(avatarModal);
});

avatarCloseBtn.addEventListener("click", function () {
  resetValidation(
    avatarForm,
    [avatarInput],
    settings
  );
  closeModal(avatarModal);
});

avatarForm.addEventListener("submit", handleAvatarSubmit);


function handleAddCardSubmit(evt) {
  evt.preventDefault();
  setButtonText(newPostSubmitBtn, true);

  const inputValues = {
    link: newPostImageLinkInput.value,
    name: newPostCaptionInput.value,
  };

  api
    .addNewCard(inputValues)
    .then((data) => {
      const cardElement = getCardElement(data);
      cardsList.prepend(cardElement);
      evt.target.reset();
      closeModal(newPostModal);
    })
    .catch(console.error)
    .finally(() => {
      setButtonText(newPostSubmitBtn, false);
    });
}

function handleAvatarSubmit(evt) {
  setButtonText(avatarSubmitBtn, true);
  evt.preventDefault();
  api
  .editAvatarInfo(avatarInput.value)
  .then((data) => {
    profileAvatarEl.src = data.avatar;
    closeModal(avatarModal);
  })
  .catch(console.error)

  .finally(() => {
  setButtonText(avatarSubmitBtn, false);

});

}

newPostForm.addEventListener("submit", handleAddCardSubmit);

deleteForm.addEventListener("submit", cardDeleteSubmit);

deleteCloseBtn.addEventListener("click", () => {
  closeModal(deleteModal);
});

deleteCancelBtn.addEventListener("click", () => {
  closeModal(deleteModal);
});


enableValidation(settings);

