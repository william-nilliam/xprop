 function loadEventInfo(eventId, calendarId) {
  let event_data = {'event': null, 'recurringEvent': null};

  try {
    event_data.event = Calendar.Events.get(calendarId, eventId);
  } catch (error) {
    console.error(error)
    notify(error)
  }
  
  if (!event_data.event) {
    // This is a new event still being created.
    console.log('Cannot edit new event. Save event then return to edit extended properties')
    return null;
  }

  if('recurringEventId' in event_data.event) {
    event_data.recurringEvent = Calendar.Events.get(calendarId, event_data.event.recurringEventId);
  }
  return event_data;
}

function readSeriesProperty() {
  userProperties = PropertiesService.getUserProperties();
  isSeries = userProperties.getProperty("SERIES_TOGGLE");
  
  if (!isSeries) {
    isSeries = false;
    userProperties.setProperty("SERIES_TOGGLE", "false");
  } else {
    if (isSeries === "true") {
      isSeries = true;
    } else {
      isSeries = false;
    }
  }

  return isSeries;
}

function onCalendarEventOpen(e) {
  isSeries = readSeriesProperty();

  return buildPropDisplay(isSeries, e.calendar.calendarId, e.calendar.id, e.calendar.recurringEventId);
}

function testNotification(e) {
  return notify(e.commonEventObject.parameters['notifyText']);
}

function notify(text) {
  let response = CardService.newActionResponseBuilder();
      response.setNotification(
        CardService.newNotification().setText(text)
      );
  
  return response.build();
}