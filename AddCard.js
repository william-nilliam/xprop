function handleAddButt(e) {
  let params = e.commonEventObject.parameters;

  if(params['isRecurringEvent'] === 'true') {
    params['isRecurringEvent'] = true;
  }

  let navigation = CardService.newNavigation().pushCard(buildAddCard(params));
  let response = CardService.newActionResponseBuilder();
      response.setNavigation(navigation);

  return response.build();
}

function buildAddCard(params) {
  let addCard = CardService.newCardBuilder();
  let headerTxt = 'Instance Property';

  if(params['isRecurringEvent']) {
    headerTxt = 'Series Property';
  }

  params['isRecurringEvent'] = params['isRecurringEvent'].toString();

  addCard.addSection(
    CardService.newCardSection()
      .setHeader(headerTxt)
      .addWidget(
        CardService.newTextInput()
          .setFieldName('key')
          .setTitle('Key:')
      )
      .addWidget(
        CardService.newTextInput()
          .setFieldName('value')
          .setTitle('Value:')
      )
      .addWidget(
        CardService.newSelectionInput()
          .setType(CardService.SelectionInputType.DROPDOWN)
          .setFieldName('visibility')
          .setTitle('Visibility')
          .addItem('Private', 'private', true)
          .addItem('Shared', 'shared', false)
      )
      .addWidget(
        CardService.newTextButton()
          .setText('Add Property')
          .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
          .setOnClickAction(
            CardService.newAction()
              .setFunctionName('handleAddProp')
              .setParameters(params)
          )
      )
  );

  return addCard.build();
}

function handleAddProp(e) {
  let selectedProps = e.commonEventObject.parameters;

  // Package form input for display on confirmation card
  for(key in e.commonEventObject.formInputs) {
    selectedProps[key] = e.commonEventObject.formInputs[key].stringInputs.value[0];
  }

  let navigation = CardService.newNavigation().pushCard(buildAddConfirm(selectedProps));
  let response = CardService.newActionResponseBuilder();
      response.setNavigation(navigation);

  return response.build();
}

/**
 * Build out confirmation card for Add-property functionality
 * Expects obj with {key: 'key', value: 'value', visibility: 'private' | 'shared', isRecurringEvent: [bool]}
 */

function buildAddConfirm(propertyInfo) {
  let card = CardService.newCardBuilder();
  let eventViewText = 'instance';

  if(propertyInfo.isRecurringEvent == "true") {
    eventViewText = 'series';
  }

  card.addSection(
    CardService.newCardSection()
      .addWidget(
        CardService.newDecoratedText()
          .setText('<b>Review Property</b>')
      )
  );

  card.addSection(
    CardService.newCardSection()
      .addWidget(
        CardService.newDecoratedText()
          .setTopLabel('Property')
          .setText(propertyInfo.key + ': ' + propertyInfo.value)
      )
      .addWidget(
        CardService.newDecoratedText()
          .setTopLabel('Visibility')
          .setText(propertyInfo.visibility)
      ).addWidget(
        CardService.newDecoratedText()
          .setTopLabel('Instance/Series')
          .setText('Operating on event <b>' + eventViewText + '</b>.')
      )
      .addWidget(
        CardService.newTextButton()
          .setText('Confirm')
          .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
          .setOnClickAction(
            CardService.newAction()
              .setFunctionName('handleAddConfirm')
              .setParameters(propertyInfo)
          )
      )
  );

  return card.build();
}

function handleAddConfirm(e) {
  let fieldsObj = e.commonEventObject.parameters;
  let eventId = null;

  if(fieldsObj.isRecurringEvent == "true") {
    eventId = fieldsObj.recurringEventId;
    fieldsObj.isRecurringEvent = true;
  } else {
    eventId = fieldsObj.eventId;
    fieldsObj.isRecurringEvent = false;
  }

  let eventObj = Calendar.Events.get(fieldsObj.calendarId, eventId);

  if(!eventObj.hasOwnProperty('extendedProperties')) {
    eventObj.extendedProperties = {};
  }

  if(!eventObj.extendedProperties.hasOwnProperty(fieldsObj.visibility)) {
    eventObj.extendedProperties[fieldsObj.visibility] = {};
  }

  eventObj['extendedProperties'][fieldsObj.visibility][fieldsObj.key] = fieldsObj.value;

  Calendar.Events.update(eventObj, e.calendar.calendarId, eventId);

  if(!fieldsObj.hasOwnProperty("recurringEventId")) {
    fieldsObj.recurringEventId = null;
  }

  let response = CardService.newActionResponseBuilder();
      response.setNavigation(
        CardService.newNavigation()
          .popToRoot()
          .updateCard(buildPropDisplay(fieldsObj.isRecurringEvent, fieldsObj.calendarId, fieldsObj.eventId, fieldsObj.recurringEventId))
      );

  return response.build();
}