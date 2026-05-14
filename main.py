import os
import json
from datetime import datetime, timedelta
import random

from flask import (
        Flask,
        render_template,
        request,
        send_file,
        jsonify,
        redirect,
        url_for
        )


datapath='./data/'
app = Flask(__name__)

# Store event logs in memory
event_logs = []
max_events = 100

def normalize_sensor_data(sensor, sensor_type=None, sensor_id=None):
    """Normalize sensor fields to a common shape."""
    if not isinstance(sensor, dict):
        return sensor
    
    sensor['sid'] = sensor.get('sid') or sensor.get('Stasiun') or sensor.get('File') or sensor_id
    sensor_type = sensor_type or sensor.get('type') or ('vibration' if str(sensor.get('sid', '')).startswith('CS') else 'monitoring')
    sensor['type_name'] = sensor.get('type_name') or sensor_type
    
    lat_value = sensor.get('lat') if sensor.get('lat') is not None else sensor.get('Lat') if sensor.get('Lat') is not None else sensor.get('LAT') if sensor.get('LAT') is not None else None
    lng_value = sensor.get('lng') if sensor.get('lng') is not None else sensor.get('Lon') if sensor.get('Lon') is not None else sensor.get('LON') if sensor.get('LON') is not None else sensor.get('lon') if sensor.get('lon') is not None else None
    location = sensor.get('location')
    if lat_value is None and location is not None:
        if isinstance(location, (list, tuple)) and len(location) >= 2:
            lat_value = location[0]
        elif isinstance(location, dict):
            lat_value = location.get('lat') or location.get('Lat') or location.get('LAT')
    if lng_value is None and location is not None:
        if isinstance(location, (list, tuple)) and len(location) >= 2:
            lng_value = location[1]
        elif isinstance(location, dict):
            lng_value = location.get('lng') or location.get('Lon') or location.get('LON') or location.get('lon')
    try:
        sensor['lat'] = float(lat_value) if lat_value is not None else None
    except (TypeError, ValueError):
        sensor['lat'] = None
    try:
        sensor['lng'] = float(lng_value) if lng_value is not None else None
    except (TypeError, ValueError):
        sensor['lng'] = None
    
    sensor['status'] = sensor.get('status') or sensor.get('Status') or 'green'
    sensor['last_update'] = sensor.get('last_update') or sensor.get('lastUpdate') or datetime.now().isoformat()
    
    return sensor


def add_event(event_type, sensor_id, message, severity='info'):
    """Add event to the event log"""
    event = {
        'timestamp': datetime.now().isoformat(),
        'type': event_type,
        'sensor_id': sensor_id,
        'message': message,
        'severity': severity  # info, warning, error
    }
    event_logs.insert(0, event)
    # Keep only last 100 events
    if len(event_logs) > max_events:
        event_logs.pop()
    return event

@app.route('/')
def home():
    return render_template('main.html')

@app.route('/api/get')
def get_sensor():
    """
    Fetch sensor data
    Args: rep=reponame&sty=sensor_type&sid=sensor_id
    Example:
      /api/get?rep=cisewu&sty=vibration&sid=CS064
      /api/get?rep=cisewu&sty=all&sid=all (get all sensors)
    """
    
    repo = request.args.get('rep', 'cisewu')
    sty = request.args.get('sty', 'all')
    sensorid = request.args.get('sid', 'all')
    dlst = []
    
    try:
        # If sty is 'all', get both monitoring and vibration
        if sty == 'all':
            types = ['monitoring', 'vibration']
        else:
            types = [sty]
        
        for sensor_type in types:
            dpath = f'{datapath}/{repo}/{sensor_type}'
            
            if not os.path.exists(dpath):
                continue
            
            if sensorid == 'all':
                flst = os.listdir(dpath)
                for dfl in flst:
                    dfl = dfl.strip()
                    if not dfl or not dfl.endswith('.json'):
                        continue
                    try:
                        with open(f'{dpath}/{dfl}') as fl:
                            sensor_data = json.load(fl)
                            sensor_data = normalize_sensor_data(sensor_data, sensor_type, sensor_id=dfl.replace('.json', ''))

                            # Randomly simulate issues for dynamism
                            if random.random() < 0.05:
                                sensor_data['status'] = random.choice(['offline', 'red', 'yellow'])

                            if sensor_data.get('lat') is None or sensor_data.get('lng') is None:
                                continue
                            dlst.append(sensor_data)
                    except Exception as e:
                        print(f"Error reading {dfl}: {e}")
            else:
                fpath = f'{dpath}/{sensorid}.json'
                if os.path.exists(fpath):
                    try:
                        with open(fpath) as fl:
                            sensor_data = json.load(fl)
                            sensor_data = normalize_sensor_data(sensor_data, sensor_type, sensor_id=sensorid)
                            
                            # Randomly simulate issues for dynamism
                            if random.random() < 0.05:
                                sensor_data['status'] = random.choice(['offline', 'red', 'yellow'])
                                
                            if sensor_data.get('lat') is None or sensor_data.get('lng') is None:
                                continue
                            dlst.append(sensor_data)
                    except Exception as e:
                        print(f"Error reading {sensorid}: {e}")
    
    except Exception as e:
        print(f"API Error: {e}")
        return jsonify({"error": str(e)}), 500
    
    return jsonify(dlst)

@app.route('/api/status')
def get_status():
    """
    Get overall system status and statistics
    """
    try:
        # Get all sensors
        all_sensors = json.loads(get_sensor().data)
        
        total = len(all_sensors)
        active = sum(1 for s in all_sensors if s.get('status') == 'green')
        offline = sum(1 for s in all_sensors if s.get('status') in ['offline', 'unknown'])
        alert = sum(1 for s in all_sensors if s.get('status') in ['red', 'warning'])
        warning = sum(1 for s in all_sensors if s.get('status') == 'yellow')
        
        # Calculate uptime (mock)
        uptime = min(100, round(random.uniform(95, 100), 1))
        
        status_data = {
            'total_sensors': total,
            'active': active,
            'offline': offline,
            'alert': alert,
            'warning': warning,
            'network_uptime': uptime,
            'timestamp': datetime.now().isoformat(),
            'system_status': 'normal' if alert == 0 else 'warning' if warning > 0 else 'alert'
        }
        
        return jsonify(status_data)
    
    except Exception as e:
        print(f"Status Error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/events')
def get_events():
    """Get event logs"""
    limit = request.args.get('limit', 50, type=int)
    sensor_filter = request.args.get('sensor', None)
    
    # Simulate some random system events if log is empty
    if not event_logs:
        add_event('SYSTEM', 'SYS', 'Monitoring system started', 'info')
        add_event('NETWORK', 'GW-01', 'Gateway connection established', 'info')
    
    # Occasionally add a random event to make it feel alive
    if random.random() < 0.2:
        try:
            # Pick a random sensor
            repo = 'cisewu'
            sty = random.choice(['monitoring', 'vibration'])
            dpath = f'{datapath}/{repo}/{sty}'
            if os.path.exists(dpath):
                sensors = [f.replace('.json', '') for f in os.listdir(dpath) if f.endswith('.json')]
                if sensors:
                    sid = random.choice(sensors)
                    types = ['STATUS', 'DATA', 'SIGNAL']
                    msg = random.choice(['Data packet received', 'Signal strength optimal', 'Status heartbeat OK', 'Calibrating...'])
                    add_event(random.choice(types), sid, msg, 'info')
        except:
            pass

    events = event_logs
    
    if sensor_filter:
        events = [e for e in events if e['sensor_id'] == sensor_filter]
    
    return jsonify(events[:limit])

@app.route('/api/event/add', methods=['POST'])
def add_event_api():
    """Add a new event (for testing)"""
    data = request.get_json()
    
    event = add_event(
        event_type=data.get('type', 'info'),
        sensor_id=data.get('sensor_id', 'SYSTEM'),
        message=data.get('message', ''),
        severity=data.get('severity', 'info')
    )
    
    return jsonify(event)

@app.route('/api/sensor/<sensor_id>')
def get_sensor_detail(sensor_id):
    """Get detailed info for a specific sensor"""
    repo = request.args.get('rep', 'cisewu')
    
    try:
        for sensor_type in ['monitoring', 'vibration']:
            fpath = f'{datapath}/{repo}/{sensor_type}/{sensor_id}.json'
            if os.path.exists(fpath):
                with open(fpath) as fl:
                    sensor_data = json.load(fl)
                    sensor_data = normalize_sensor_data(sensor_data, sensor_type, sensor_id=sensor_id)
                    # Randomly simulate issues for dynamism
                    if random.random() < 0.05:
                        sensor_data['status'] = random.choice(['offline', 'red', 'yellow'])
                    return jsonify(sensor_data)
        
        return jsonify({"error": "Sensor not found"}), 404
    
    except Exception as e:
        print(f"Sensor Detail Error: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000, debug=True)
