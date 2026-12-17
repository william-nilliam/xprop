function buildDelConfirm(selectedProps, isSeries) {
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
          .setBackgroundColor('#ff0000')
          .setText('Confirm')
          .setOnClickAction(
            CardService.newAction()
              .setFunctionName('handleDelConfirm')
              .setParameters({'entries': JSON.stringify(selectedProps), 'isSeries': isSeries.toString()})
          )
      )
  );

  return card.build();
}

function handleDelButt(e) {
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
  
  return buildDelConfirm(selectedProps, isSeries);
}

function handleDelConfirm(e) {
  let deleteList = JSON.parse(e.commonEventObject.parameters['entries']);
  let isSeries = false;

  if(e.commonEventObject.parameters['isSeries'] === 'true') {
    isSeries = true;
  }

  let events = loadEventInfo(e.calendar.id, e.calendar.calendarId);

  let event = events.event;

  if(isSeries) {
    event = events.recurringEvent;
  }

  if(Object.keys(deleteList.private).length > 0) {
    for(key in deleteList.private) {
      delete event.extendedProperties.private[key];
    }
  }

  if(Object.keys(deleteList.shared).length > 0) {
    for(key in deleteList.shared) {
      delete event.extendedProperties.shared[key];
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