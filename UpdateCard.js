function myFunction() {
  
}

function buildUpdateCard(selectedProps, isSeries) {
  let card = CardService.newCardBuilder();
  let viewLabel = 'Instance';

  if(isSeries) {
    viewLabel = 'Series';
  }

  card.addSection(
    CardService.newCardSection()
      .addWidget(
        CardService.newTextParagraph()
          .setText('Edit <b>' + viewLabel + '</b> Properties')
      )
  );


   if(Object.keys(selectedProps.private).length > 0) {
    let privateSection = CardService.newCardSection().setHeader('Private Properties');
    for (key in selectedProps.private) {
      privateSection.addWidget(
        CardService.newTextInput()
          .setFieldName('pProp_' + key)
          .setTitle(key)
          .setHint(selectedProps.private[key])
      );
    }
    card.addSection(privateSection);
  }

  if(Object.keys(selectedProps.shared).length > 0) {
    let sharedSection = CardService.newCardSection().setHeader('Shared Properties');
    for (key in selectedProps.shared) {
      sharedSection.addWidget(
        CardService.newTextInput()
          .setFieldName('sProp_' + key)
          .setTitle(key)
          .setHint(selectedProps.shared[key])
      );
    }
    card.addSection(sharedSection);
  }

  card.addSection(
    CardService.newCardSection()
      .addWidget(
        CardService.newTextButton()
          .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
          .setText('Review')
          .setOnClickAction(
            CardService.newAction()
              .setFunctionName('handleUpdateReview')
              .setParameters({'isSeries': isSeries.toString()})
          )
      )
  );

  return card.build();
}

function buildUpdateConfirm(selectedProps, isSeries) {
  let card = CardService.newCardBuilder();
  let viewLabel = 'Instance';

  if(isSeries) {
    viewLabel = 'Series';
  }

  card.addSection(
    CardService.newCardSection()
      .addWidget(
        CardService.newTextParagraph()
          .setText('Review <b>' + viewLabel + '</b> Properties')
      )
  );
  

  if(Object.keys(selectedProps.private).length > 0) {
    let privateSection = CardService.newCardSection().setHeader('Private Properties');
    for (key in selectedProps.private) {
      privateSection.addWidget(
        CardService.newDecoratedText()
          .setTopLabel(key)
          .setText(selectedProps.private[key])
      );
    }
    card.addSection(privateSection);
  }

  if(Object.keys(selectedProps.shared).length > 0) {
    let sharedSection = CardService.newCardSection().setHeader('Shared Properties');
    for (key in selectedProps.shared) {
      sharedSection.addWidget(
        CardService.newDecoratedText()
          .setTopLabel(key)
          .setText(selectedProps.shared[key])
      );
    }
    card.addSection(sharedSection);
  }


  card.addSection(
    CardService.newCardSection()
      .addWidget(
        CardService.newTextButton()
          .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
          .setText('Confirm')
          .setOnClickAction(
            CardService.newAction()
              .setFunctionName('handleUpdateConfirm')
              .setParameters({'entries': JSON.stringify(selectedProps), 'isSeries': isSeries.toString()})
          )
      )
  );

  return card.build();
}

function handleUpdateButt(e) {
  let selectedProps = {private: {}, shared: {}};

  if(e.commonEventObject.hasOwnProperty('formInputs')) {
    for(key in e.commonEventObject.formInputs) {
      if (key.slice(0, 5) === 'pProp') {
        selectedProps.private[key.slice(6)] = e.commonEventObject.formInputs[key].stringInputs.value[0];
      } else if (key.slice(0, 5) === 'sProp') {
        selectedProps.shared[key.slice(6)] = e.commonEventObject.formInputs[key].stringInputs.value[0];
      }
    }
  } else {
    let response = CardService.newActionResponseBuilder();
        response.setNotification(
          CardService.newNotification().setText('No properties selected.')
        );
    
    return response.build();
  }

  /*
  let response = CardService.newActionResponseBuilder();
      response.setNotification(
        CardService.newNotification().setText(JSON.stringify(selectedProps))
      );
  
  return response.build();
  */

  let isSeries = false;
  if(e.commonEventObject.parameters['isSeries'] === 'true') {
    isSeries = true;
  }
  
  return buildUpdateCard(selectedProps, isSeries);
}

function handleUpdateReview(e) {
  let selectedProps = {private: {}, shared: {}};

  if(e.commonEventObject.hasOwnProperty('formInputs')) {
    for(key in e.commonEventObject.formInputs) {
      if (key.slice(0, 5) === 'pProp') {
        selectedProps.private[key.slice(6)] = e.commonEventObject.formInputs[key].stringInputs.value[0];
      } else if (key.slice(0, 5) === 'sProp') {
        selectedProps.shared[key.slice(6)] = e.commonEventObject.formInputs[key].stringInputs.value[0];
      }
    }
  } else {
    let response = CardService.newActionResponseBuilder();
        response.setNotification(
          CardService.newNotification().setText('No properties selected.')
        );
    
    return response.build();
  }

  let isSeries = false;
  if(e.commonEventObject.parameters['isSeries'] === 'true') {
    isSeries = true;
  }
  
  return buildUpdateConfirm(selectedProps, isSeries);
}

function handleUpdateConfirm(e) {
  let updateList = JSON.parse(e.commonEventObject.parameters['entries']);
  let isSeries = false;

  if(e.commonEventObject.parameters['isSeries'] === 'true') {
    isSeries = true;
  }

  let events = loadEventInfo(e.calendar.id, e.calendar.calendarId);

  let event = events.event;

  if(isSeries) {
    event = events.recurringEvent;
  }

  if(Object.keys(updateList.private).length > 0) {
    for(key in updateList.private) {
      event.extendedProperties.private[key] = updateList.private[key];
    }
  }

  if(Object.keys(updateList.shared).length > 0) {
    for(key in updateList.shared) {
      event.extendedProperties.shared[key] = updateList.shared[key];
    }
  }

  //return notify(JSON.stringify(event.extendedProperties));

  try {
    Calendar.Events.update(event, e.calendar.calendarId, event.id);
  } catch (err) {
    console.log(err);
  }

  let response = CardService.newActionResponseBuilder();
      response.setNavigation(
        CardService.newNavigation()
          .popToRoot()
          .updateCard(buildPropDisplay(isSeries, e.calendar.calendarId, e.calendar.id, events.event.recurringEventId))
      );

  return response.build();
}

function readoutFormInputs(e) {
  let text = 'No properties selected.';
  if(e.commonEventObject.hasOwnProperty('formInputs')) {
    let selectedProps = {};
    for(key in e.commonEventObject.formInputs) {
      selectedProps[key] = e.commonEventObject.formInputs[key].stringInputs.value[0];
    }
    text = JSON.stringify(selectedProps);
  }
  let response = CardService.newActionResponseBuilder();
      response.setNotification(
        CardService.newNotification().setText(text)
      );
  
  return response.build();
}

function handlePropCheckBox(e) {
  //do nothing
}