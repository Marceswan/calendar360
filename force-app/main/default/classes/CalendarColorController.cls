public with sharing class CalendarColorController {
  @AuraEnabled(cacheable=true)
  public static Map<String, Map<String, String>> getColorMap() {
    Map<String, Map<String, String>> colorMap = new Map<String, Map<String, String>>();

    for (Calendar_Color__mdt cc : [
      SELECT Value__c, Background_Color__c, Text_Color__c
      FROM Calendar_Color__mdt
    ]) {
      Map<String, String> colors = new Map<String, String>();
      colors.put('backgroundColor', cc.Background_Color__c);
      colors.put(
        'textColor',
        String.isBlank(cc.Text_Color__c) ? null : cc.Text_Color__c
      );
      colorMap.put(cc.Value__c, colors);
    }

    return colorMap;
  }
}
