function buildPropDisplay(isSeriesView, calendarId, eventId, recurringEventId) {

  /* INITIALIZATION */

  let card = CardService.newCardBuilder();
  let events = loadEventInfo(eventId, calendarId);

  let headerStr = 'Instance Properties';
  let displayEvent = events.event;

  if(isSeriesView) {
    if(events.recurringEvent == null) {
      isSeriesView = false;
    } else {
      displayEvent = events.recurringEvent;
      headerStr = 'Series Properties';
    }
  }

  /* BUILD HEADER */

  let toggleActionParams = {
    'functionName': 'buildSeriesViewToggle',
    'params': {
      'sectionHeader': headerStr
    }
  };

  if (events.recurringEvent == null) {
    toggleActionParams = {
      'functionName': 'testNotification',
      'params': {
        'notifyText': 'Event is not part of a series.'
      }
    };
  }

  let topToggle = CardService.newCardSection();
  let seriesToggle = CardService.newDecoratedText()
                      .setText('View series properties')
                      .setSwitchControl(CardService.newSwitch()
                        .setSelected(isSeriesView)
                        .setFieldName('eventView')
                        .setControlType(CardService.SwitchControlType.SWITCH)
                        .setOnChangeAction(CardService.newAction()
                          .setFunctionName(toggleActionParams.functionName)
                          .setParameters(toggleActionParams.params)
                        )
                      );
  topToggle.addWidget(seriesToggle);
  card.addSection(topToggle);


  let propDisplay = CardService.newCardSection()
    .addWidget(CardService.newTextParagraph().setText('<b>' + headerStr + '<b>'));

  card.addSection(propDisplay);


  /* CREATE & FILL SECTIONS FOR PRIVATE & SHARED EXTENDED PROPERTIES */

  let hasXprops = displayEvent.hasOwnProperty('extendedProperties');

  let privateSection = null;

  if(hasXprops && displayEvent.extendedProperties.hasOwnProperty('private')) {
    privateSection = CardService.newCardSection().setHeader('Private Properties');
    for (key in displayEvent.extendedProperties.private) {
      privateSection.addWidget(
        CardService.newDecoratedText()
          .setTopLabel(key)
          .setText(displayEvent.extendedProperties.private[key])
          .setSwitchControl(
            CardService.newSwitch()
              .setControlType(CardService.SwitchControlType.CHECK_BOX)
              .setFieldName('pProp_' + key)
              .setValue(displayEvent.extendedProperties.private[key])
              .setOnChangeAction(
                CardService.newAction()
                  .setFunctionName('handlePropCheckBox')
              )
          )
      );
    }
    card.addSection(privateSection);
  }

  let sharedSection = null;

  if(hasXprops && displayEvent.extendedProperties.hasOwnProperty('shared')) {
    sharedSection = CardService.newCardSection().setHeader('Shared Properties');
    for (key in displayEvent.extendedProperties.shared) {
      sharedSection.addWidget(
        CardService.newDecoratedText()
          .setTopLabel(key)
          .setText(displayEvent.extendedProperties.shared[key])
          .setSwitchControl(
            CardService.newSwitch()
              .setControlType(CardService.SwitchControlType.CHECK_BOX)
              .setFieldName('sProp_' + key)
              .setValue(displayEvent.extendedProperties.shared[key])
              .setOnChangeAction(
                CardService.newAction()
                  .setFunctionName('handlePropCheckBox')
              )
        )
      );
    }
    card.addSection(sharedSection);
  }

  if(!hasXprops) {
    card.addSection(
      CardService.newCardSection()
        .addWidget(
          CardService.newTextParagraph()
            .setText('No properties to display')
        )
    );
  }

  /* CREATE BUTTON SET FOR ADD, EDIT, DELETE */

  let params = {
    'isRecurringEvent': isSeriesView.toString(),
    'calendarId': calendarId,
    'eventId': eventId
  }

  if(recurringEventId != null) {
    params.recurringEventId = recurringEventId;
  }

  let addAction = CardService.newAction();
      addAction.setFunctionName('handleAddButt');
      addAction.setParameters(params);

  let updateAction = CardService.newAction();
      updateAction.setFunctionName('handleUpdateButt');
      updateAction.setParameters({'isSeries': isSeriesView.toString()});
  
  let deleteAction = CardService.newAction();
      deleteAction.setFunctionName('handleDelButt');
      deleteAction.setParameters({'isSeries': isSeriesView.toString()});

  let addButt = CardService.newTextButton()
                .setText('Add')
                .setOnClickAction(addAction)
                .setTextButtonStyle(CardService.TextButtonStyle.FILLED);

  let editButt = CardService.newTextButton()
                .setText('Edit')
                .setOnClickAction(updateAction)
                .setTextButtonStyle(CardService.TextButtonStyle.FILLED);

  let delButt = CardService.newTextButton()
                .setText('Delete')
                .setOnClickAction(deleteAction)
                .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
                .setBackgroundColor('#ff0000');

  card.addSection(
    CardService.newCardSection()
      .addWidget(
        CardService.newButtonSet()
          .addButton(addButt)
          .addButton(editButt)
          .addButton(delButt)
      )
  );


  return card.build();
}

function buildSeriesViewToggle(e) {
  //Use Navigation action to alter card stack
  let isSeriesView = false;
  if(e.commonEventObject.parameters['sectionHeader'] == 'Instance Properties') {
    isSeriesView = true;
  }

  if(isSeriesView) {
    PropertiesService.getUserProperties().setProperty("SERIES_TOGGLE", "true")
  } else {
    PropertiesService.getUserProperties().setProperty("SERIES_TOGGLE", "false")
  }

  //let replacementCard = buildPropDisplay(isSeriesView, e.commonEventObject.parameters['eventId'], e.commonEventObject.parameters['calendarId']);
  let replacementCard = buildPropDisplay(isSeriesView, e.calendar.calendarId, e.calendar.id, e.calendar.recurringEventId);
  let navigation = CardService.newNavigation().updateCard(replacementCard);
  let response = CardService.newActionResponseBuilder();
      response.setNavigation(navigation);

  return response.build();
}

