@IsTest
private class CalendarColorControllerTest {
  @IsTest
  static void testGetColorMapReturnsSeedRecords() {
    Map<String, Map<String, String>> colorMap = CalendarColorController.getColorMap();

    System.assertNotEquals(null, colorMap, 'Color map should not be null');
    System.assert(
      colorMap.containsKey('one'),
      'Should contain seed record "one"'
    );
    System.assert(
      colorMap.containsKey('two'),
      'Should contain seed record "two"'
    );
    System.assert(
      colorMap.containsKey('three'),
      'Should contain seed record "three"'
    );
    System.assert(
      colorMap.containsKey('four'),
      'Should contain seed record "four"'
    );
    System.assert(
      colorMap.containsKey('five'),
      'Should contain seed record "five"'
    );
  }

  @IsTest
  static void testGetColorMapStructure() {
    Map<String, Map<String, String>> colorMap = CalendarColorController.getColorMap();

    Map<String, String> oneColor = colorMap.get('one');
    System.assertNotEquals(
      null,
      oneColor,
      'Seed record "one" should have color data'
    );
    System.assertEquals(
      '#CFEBFE',
      oneColor.get('backgroundColor'),
      'Background color for "one"'
    );
    System.assertEquals(
      null,
      oneColor.get('textColor'),
      'Text color for "one" should be null'
    );
  }

  @IsTest
  static void testGetColorMapBackgroundColors() {
    Map<String, Map<String, String>> colorMap = CalendarColorController.getColorMap();

    System.assertEquals('#DAA520', colorMap.get('two').get('backgroundColor'));
    System.assertEquals(
      '#ADFF2F',
      colorMap.get('three').get('backgroundColor')
    );
    System.assertEquals('#FFC0CB', colorMap.get('four').get('backgroundColor'));
    System.assertEquals('#53BED6', colorMap.get('five').get('backgroundColor'));
  }
}
