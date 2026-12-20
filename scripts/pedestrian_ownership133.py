"""Surface ownership for reviewed mapped streets, independent of navigation class."""

# Reviewed outdoor pedestrian streets with ordinary asphalt as their visible floor.
# Excludes signed motor access, tunnels, elevated connectors and custom plaza models.
PEDESTRIAN_IDS={'167597856','377154954','389628250','455015957','456356702',
                '456522812','456540203','456540211','456922946','1214721599','1544714447'}


def pedestrian_surface(road):
    return (road['id'] in PEDESTRIAN_IDS and road['kind']=='pedestrian'
            and road.get('layer','0:no:no')=='0:no:no')
