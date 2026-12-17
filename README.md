# xProp

xProp is a Google Workspace add-on for Google Calendar. Calendar integrations can attach key-value metadata to events through the Calendar API, but the standard event details UI does not show it. xProp brings those extended properties into the Calendar side panel (CardService) so users can inspect or maintain them without calling the API directly.

**Deployment status.** The repository provides source code and an example manifest for an Apps Script test deployment. No live deployment or Google Workspace Marketplace listing has been verified.

## How it works

Open xProp in the Calendar side panel and select a saved event. The card groups properties by visibility. Private properties belong to the copy of the event on the selected calendar. Shared properties are visible across attendee copies through the Calendar API. On a recurring occurrence, **View series properties** switches between the occurrence and the recurring series. [Google Calendar extended properties](https://developers.google.com/workspace/calendar/api/guides/extended-properties)

Use **Add** to enter a key, value, and visibility. Adding an existing key in the same visibility group replaces its value. Use the checkboxes to select properties before choosing **Edit** or **Delete**. All three actions have a confirmation step.

The Apps Script V8 runtime hosts the add-on. The manifest's event-open trigger calls `onCalendarEventOpen` in `EventView.js`, which reads the event context. `TopCard.js` builds the CardService UI, and `AddCard.js`, `UpdateCard.js`, and `DeleteCard.js` handle changes. The advanced Calendar service reads and updates event records through `Calendar.Events.get` and `Calendar.Events.update`. Event metadata lives in Calendar, and Apps Script's `PropertiesService` stores each user's series-view preference.

## Setup and test deployment

1. Create a standalone Apps Script project using a Google account with access to Calendar. Copy the five JavaScript files into the project's script files.
2. In **Project Settings**, enable **Show "appsscript.json" manifest file in editor**. Copy [the example manifest](appsscript.example.json) into the project's `appsscript.json`. Replace `addOns.common.logoUrl` with an accessible HTTPS image URL and add `"currentEventAccess": "METADATA"` under `addOns.calendar` so Calendar supplies the event identifiers. Keep V8, the `onCalendarEventOpen` trigger, and the disabled Calendar homepage. [Calendar manifest reference](https://developers.google.com/apps-script/manifest/calendar-addons)
3. Enable **Google Calendar API v3** through the Apps Script advanced Calendar service. The manifest already declares the service as `Calendar`. Apps Script enables the API automatically for its default Cloud project. For a linked standard Cloud project, enable the Google Calendar API in that project. [Advanced Google services setup](https://developers.google.com/apps-script/guides/services/advanced)
4. In Apps Script, choose **Deploy → Test deployments → Install → Done**. Open Google Calendar in a browser with the same account, refresh if needed, open xProp in the side panel, and grant the requested permissions. Select a saved event on a calendar you own to try the example below. Additional testers need edit access to the script project and must belong to the script owner's domain. [Apps Script test deployment instructions](https://developers.google.com/workspace/add-ons/how-tos/testing-workspace-addons)

### OAuth scopes

The example manifest requests these scopes.

| Scope | Purpose |
| --- | --- |
| `https://www.googleapis.com/auth/calendar.addons.execute` | Run as a Calendar add-on and receive event context. |
| `https://www.googleapis.com/auth/calendar.readonly` | Read events on calendars the signed-in user can access. |
| `https://www.googleapis.com/auth/calendar.events.owned` | Write changes to events on calendars the signed-in user owns. |
| `https://www.googleapis.com/auth/script.locale` | Provide host locale and time zone metadata via `useLocaleFromApp`. The current cards use fixed English labels. |

[Calendar OAuth scopes](https://developers.google.com/workspace/calendar/api/auth) · [Apps Script locale settings](https://developers.google.com/workspace/add-ons/guides/access-user-locale-timezone)

## Example

On a saved, non-recurring test event, choose **Add**, enter the key `workflow_status` and the value `ready`, choose **Private**, then review and confirm. The **Private Properties** section should display `workflow_status` with the value `ready`. The corresponding Calendar API response fragment is:

```json
{
  "extendedProperties": {
    "private": {
      "workflow_status": "ready"
    }
  }
}
```

## Known limitations

- Save an event before opening it in xProp. Unsaved or unreadable events can fail to render the card.
- Edit and Delete log Calendar update errors without displaying them in the card. Reopen the event to verify whether the change was saved.
- Writes update the full event resource without a conditional version check, so changes made concurrently by another client can be overwritten. [Calendar Events update reference](https://developers.google.com/workspace/calendar/api/v3/reference/events/update)
